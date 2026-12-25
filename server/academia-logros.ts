/**
 * Los logros de la academia y el personaje de estudio (shared/academia-logros.ts, 8-dic-2026).
 *
 * - Se cuentan al leerlos (nada corre de fondo): con lo que el alumno ya hizo (prácticas, racha, lecciones, materias,
 *   niveles, juegos) se ve qué rangos alcanzó y se guarda la fecha de los nuevos. Un rango ganado nunca se quita.
 * - La primera vez que se cuentan, lo que ya tenía queda marcado como «inicial»: se muestra junto una vez, sin una
 *   fiesta por cada uno. Lo que gana después se celebra (al terminar una práctica o al entrar a su salón).
 * - El personaje y la vitrina se guardan solo con lo que el alumno tiene abierto.
 * - Mientras el alumno no lo vista a mano, el personaje se viste solo con lo mejor que ganó (`auto` dentro de `piezas`;
 *   `personajeQueSeVe`). Al elegir una prenda a mano deja de vestirse solo; en «Mi personaje» se vuelve a encender.
 * - (9-dic) El personaje 3D (shared/academia-personaje.ts) se guarda aparte, en la columna `aspecto` (null hasta que el
 *   alumno elige hombre o mujer), con su propio `auto`. Las respuestas siguen trayendo el personaje 2D (`personaje`,
 *   `piezas`) para que una pestaña vieja abierta durante el cambio no falle; las pantallas nuevas usan `aspecto`.
 * Tablas aditivas; se borran con la cuenta (server/account-deletion.ts).
 */
import type { Express, Request, Response } from "express";
import { pool } from "./db";
import { MENSAJE_CERRADA, accesoDe, frenar } from "./academia-comun";
import { minutosReales } from "./academia-carga";
import { PUNTOS_METAS_SQL } from "./academia-metas";
import { PUNTOS_TUTOR_SQL } from "./academia-tutor";
import { estaDesactivada } from "./cuenta-en-revision";
import { leccionPorId } from "@shared/academia";
import { PRACTICAS, nivelDe } from "@shared/practicas";
import {
  AL_DIA_DESDE, ERRORES_CON_TUTOR, ESPECIALES_LOGRO, FAMILIAS_LOGRO, LECCIONES_EN_UN_DIA, esAuto, normalizarPersonaje, normalizarVitrina, personajeQueSeVe, piezasDelFuego, piezasQueAbre, rangoDe, vestirSolo,
  type Abiertos, type LogroNuevo, type LogrosPublicos, type Personaje, type RespuestaLogros,
} from "@shared/academia-logros";
import { aspectoAuto, aspectoQueSeVe, conPremiosDeConjuntos, loQueAbre3D, vestirSolo3D, type Aspecto } from "@shared/academia-personaje";
import { AVANCE_COLECCION_SQL, prepararAspecto } from "./academia-coleccion";

export const LOGROS_SQL = `
CREATE TABLE IF NOT EXISTS academia_logros (
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  logro text NOT NULL,
  rango integer NOT NULL DEFAULT 1,
  ganado_at timestamp NOT NULL DEFAULT now(),
  visto_at timestamp,
  inicial boolean NOT NULL DEFAULT false,
  PRIMARY KEY (user_id, logro, rango)
);
CREATE TABLE IF NOT EXISTS academia_personajes (
  user_id integer PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  piezas jsonb NOT NULL DEFAULT '{}'::jsonb,
  vitrina jsonb NOT NULL DEFAULT '[]'::jsonb,
  logros_at timestamp,
  updated_at timestamp NOT NULL DEFAULT now()
);
ALTER TABLE academia_personajes ADD COLUMN IF NOT EXISTS aspecto jsonb;
CREATE INDEX IF NOT EXISTS academia_practicas_respuestas_alumno ON academia_practicas_respuestas (user_id, pieza);
INSERT INTO academia_logros (user_id, logro, rango, ganado_at, visto_at, inicial)
SELECT m.user_id, 'constancia', r.rango, m.logrado_at, m.logrado_at, true
  FROM academia_practicas_medallas m
  JOIN (VALUES ('racha-7', 1), ('racha-7', 2), ('racha-30', 1), ('racha-30', 2), ('racha-30', 3), ('racha-30', 4)) AS r(clave, rango) ON r.clave = m.clave
ON CONFLICT DO NOTHING;
`;

// (los niveles de fuego que abren piezas del personaje, 2D o 3D, se guardan como «fuego» con su número)
const FUEGO_CON_PIEZAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((n) => piezasDelFuego(n).length > 0 || loQueAbre3D("fuego", n).length > 0);

type Metricas = { valores: Record<string, number>; especiales: string[]; puntos: number; /** Por dónde va en los especiales que se cuentan. */ caminos: Record<string, [number, number]> };

/** El día de Texas (la sede) de una fecha de la base. */
const DIA = (c: string) => `((${c} AT TIME ZONE 'UTC') AT TIME ZONE 'America/Chicago')::date`;

/**
 * Todo lo que cuentan los logros, en una sola consulta (cada parte con su índice por alumno). (24-dic) Sin la práctica
 * del día ni los juegos, «Memoria firme», «Al día», «Luz veloz» y «Llama que no se apaga» se ganan con las lecciones, sus
 * prácticas y el tutor; quien ya los tenía los conserva.
 */
async function metricasDe(userId: number): Promise<Metricas> {
  const { rows } = await pool.query(
    // (17-dic) los repasos con el tutor (`modo` «tutor») cuentan como días y tiempo de estudio, pero no como prácticas ni
    // por sus aciertos: sus puntos entran con su tope del día (PUNTOS_TUTOR_SQL)
    `WITH t AS (
       SELECT modo, puntaje, created_at, terminado_at, items FROM academia_practicas_intentos
        WHERE user_id = $1 AND NOT prueba AND terminado_at IS NOT NULL
     ), i AS (
       SELECT * FROM t WHERE modo <> 'tutor'
     ), e AS (
       SELECT x.item FROM i CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(i.items) = 'array' THEN i.items ELSE '[]'::jsonb END) AS x(item)
     )
     SELECT
       (SELECT count(*) FROM i)::int AS practicas,
       (SELECT count(*) FROM i WHERE puntaje >= 100)::int AS perfectas,
       (SELECT count(DISTINCT ${DIA("terminado_at")}) FROM t)::int AS dias,
       (SELECT COALESCE(SUM(LEAST(GREATEST(EXTRACT(EPOCH FROM (terminado_at - created_at)), 0), 1800)), 0) FROM t)::float AS segundos,
       (SELECT COALESCE(MAX(g.dias), 0) FROM (SELECT EXTRACT(EPOCH FROM (terminado_at - lag(terminado_at) OVER (ORDER BY terminado_at))) / 86400 AS dias FROM t) g)::float AS regreso,
       (SELECT count(DISTINCT item->>'formato') FROM e WHERE item->>'formato' IS NOT NULL)::int AS formatos,
       -- (el nivel de fuego: los puntos de los aciertos y, desde el 12-dic, los de las metas del día; desde el 17-dic, los
       -- del tutor)
       ((SELECT COALESCE(SUM(ROUND((p.v #>> '{}')::numeric * 10)), 0) FROM e
          CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(e.item->'puntajes') = 'array' THEN e.item->'puntajes' ELSE '[]'::jsonb END) AS p(v)
         WHERE jsonb_typeof(p.v) = 'number') + (${PUNTOS_METAS_SQL}) + (${PUNTOS_TUTOR_SQL}))::int AS puntos,
       (SELECT COALESCE(SUM(estrellas), 0) FROM academia_practicas_lecciones WHERE user_id = $1 AND leccion_id NOT LIKE 'mision:%')::int AS estrellas,
       (SELECT count(*) FROM academia_practicas_lecciones WHERE user_id = $1 AND leccion_id NOT LIKE 'mision:%' AND reto_mejor >= 90)::int AS retos,
       (SELECT count(*) FROM academia_practicas_lecciones WHERE user_id = $1 AND leccion_id NOT LIKE 'mision:%' AND reto_mejor >= 100)::int AS retos100,
       (SELECT count(*) FROM academia_practicas_lecciones WHERE user_id = $1 AND leccion_id NOT LIKE 'mision:%' AND mejor >= $2)::int AS firmes,
       -- (las lecciones terminadas sin su práctica, y el día en que terminó más lecciones con su práctica)
       (SELECT count(*) FROM academia_lecciones x WHERE x.user_id = $1 AND x.completada_at IS NOT NULL
           AND NOT EXISTS (SELECT 1 FROM academia_practicas_lecciones p WHERE p.user_id = $1 AND p.leccion_id = x.leccion_id AND (p.mejor IS NOT NULL OR p.guiada_at IS NOT NULL)))::int AS sin_practica,
       (SELECT COALESCE(MAX(d.n), 0) FROM (
          SELECT count(DISTINCT x.leccion_id) AS n FROM academia_lecciones x
            JOIN academia_practicas_intentos p ON p.user_id = x.user_id AND p.leccion_id = x.leccion_id AND p.modo = 'cuenta' AND NOT p.prueba AND p.terminado_at IS NOT NULL
             AND ${DIA("p.terminado_at")} = ${DIA("x.completada_at")}
           WHERE x.user_id = $1 GROUP BY ${DIA("x.completada_at")}) d)::int AS en_un_dia,
       (SELECT count(DISTINCT clave) FROM academia_tutor_puntos WHERE user_id = $1 AND corregido)::int AS corregidos,
       (SELECT count(*) FROM academia_practicas_medallas WHERE user_id = $1 AND clave LIKE 'mision:%')::int AS misiones,
       (SELECT count(*) FROM academia_practicas_medallas WHERE user_id = $1 AND clave LIKE 'dominada:%')::int AS dominadas,
       (SELECT count(*) FROM academia_practicas_respuestas WHERE user_id = $1 AND pieza = 'explica' AND NOT prueba AND puntaje >= 0.8)::int AS explica,
       (SELECT count(*) FROM academia_materias WHERE user_id = $1 AND estado = 'aprobada')::int AS materias,
       (SELECT count(*) FROM academia_materias WHERE user_id = $1 AND estado = 'aprobada' AND nota >= 95)::int AS oro,
       (SELECT count(*) FROM academia_niveles WHERE user_id = $1 AND completado_at IS NOT NULL)::int AS niveles,
       (SELECT array_agg(leccion_id) FROM academia_lecciones WHERE user_id = $1 AND completada_at IS NOT NULL) AS lecciones,
       (SELECT racha FROM academia_alumnos WHERE user_id = $1)::int AS racha,
       (SELECT racha_gracia IS NOT NULL FROM academia_alumnos WHERE user_id = $1) AS gracia`,
    [userId, PRACTICAS.domina],
  );
  const r = (rows[0] ?? {}) as Record<string, any>;
  const n = (k: string) => Number(r[k] ?? 0) || 0;
  const lecciones: string[] = Array.isArray(r.lecciones) ? r.lecciones.map(String) : [];
  const minutosLecciones = lecciones.reduce((s, id) => {
    const l = leccionPorId(id);
    return s + (l ? minutosReales(id, l.leccion.minutos) : 0);
  }, 0);
  const valores: Record<string, number> = {
    constancia: n("racha"),
    dias: n("dias"),
    tiempo: Math.floor(minutosLecciones + n("segundos") / 60),
    practicas: n("practicas"),
    perfectas: n("perfectas"),
    estrellas: n("estrellas"),
    explorador: n("formatos"),
    explica: n("explica"),
    reto: n("retos"),
    firmes: n("firmes"),
    misiones: n("misiones"),
    dominadas: n("dominadas"),
    lector: lecciones.length,
    materias: n("materias"),
    excelencia: n("oro"),
    niveles: n("niveles"),
  };
  const especiales: string[] = [];
  if (n("practicas") >= 1) especiales.push("primera");
  if (lecciones.length >= AL_DIA_DESDE && n("sin_practica") === 0) especiales.push("aldia");
  if (n("regreso") >= 7) especiales.push("volviste");
  if (r.gracia === true) especiales.push("gracia");
  if (n("retos100") >= 1) especiales.push("maestria");
  if (n("en_un_dia") >= LECCIONES_EN_UN_DIA) especiales.push("carrera");
  if (n("corregidos") >= ERRORES_CON_TUTOR) especiales.push("llamas");
  const conPractica = Math.max(0, lecciones.length - n("sin_practica"));
  const caminos: Record<string, [number, number]> = {
    aldia: [conPractica, Math.max(AL_DIA_DESDE, lecciones.length)],
    llamas: [Math.min(n("corregidos"), ERRORES_CON_TUTOR), ERRORES_CON_TUTOR],
  };
  return { valores, especiales, puntos: n("puntos"), caminos };
}

type Fila = { logro: string; rango: number; ganado_at: Date | string; visto_at: Date | string | null; inicial: boolean };

const iso = (v: Date | string) => new Date(v).toISOString();

/** Lo que tiene abierto según lo guardado (el servidor decide qué piezas se pueden poner). */
function abiertosDe(filas: Fila[]): Abiertos {
  const rangos: Record<string, number> = {};
  const especiales: string[] = [];
  let fuego = 0;
  for (const f of filas) {
    if (f.logro.startsWith("esp:")) especiales.push(f.logro.slice(4));
    else if (f.logro === "fuego") fuego = Math.max(fuego, Number(f.rango));
    else rangos[f.logro] = Math.max(rangos[f.logro] ?? 0, Number(f.rango));
  }
  return { rangos, especiales, fuego };
}

const piezasDe = (logro: string, rango: number) => (logro === "fuego" ? piezasDelFuego(rango) : piezasQueAbre(logro, rango));

/** Lo que se celebra, en orden: primero lo más antiguo; de lo ganado a la vez, los especiales (como «Primer paso»),
 * luego los rangos de menor a mayor y al final el nivel de fuego. `abiertos`: lo que tiene ahora, para saber qué
 * conjuntos quedaron completos: su premio se celebra con el último logro que abrió una de sus piezas. */
function nuevosDe(sinVer: Fila[], abiertos: Abiertos): LogroNuevo[] {
  const clase = (f: Fila) => (f.logro.startsWith("esp:") ? 0 : f.logro === "fuego" ? 2 : 1);
  const lista = sinVer
    .filter((f) => !f.inicial)
    .sort((a, b) => +new Date(a.ganado_at) - +new Date(b.ganado_at) || clase(a) - clase(b) || Number(a.rango) - Number(b.rango))
    .map((f) => ({ id: f.logro, rango: Number(f.rango), at: iso(f.ganado_at), piezas: piezasDe(f.logro, Number(f.rango)), prendas: loQueAbre3D(f.logro, Number(f.rango)) }));
  return conPremiosDeConjuntos(lista, abiertos);
}

/** Cuenta los logros del alumno, guarda los rangos nuevos y devuelve todo lo que ve en «Mis logros». */
export async function revisarLogros(userId: number): Promise<RespuestaLogros> {
  const m = await metricasDe(userId);
  const [{ rows: ya }, { rows: pj }] = await Promise.all([
    pool.query(`SELECT logro, rango, ganado_at, visto_at, inicial FROM academia_logros WHERE user_id = $1`, [userId]),
    pool.query(`SELECT piezas, vitrina, logros_at, aspecto FROM academia_personajes WHERE user_id = $1`, [userId]),
  ]);
  const primera = !pj[0]?.logros_at;
  // (la primera vez, lo ganado con lo estudiado antes entra callado, con un solo aviso de bienvenida; pero si lo que
  // estrena los logros es su primera práctica, «Primer paso» se celebra igual)
  const inicialDe = (logro: string) => primera && !(logro === "esp:primera" && (m.valores.practicas ?? 0) <= 1);
  const tiene = new Set((ya as Fila[]).map((f) => `${f.logro}#${f.rango}`));
  const faltan: [string, number][] = [];
  for (const f of FAMILIAS_LOGRO) {
    const r = rangoDe(f, m.valores[f.id] ?? 0);
    for (let k = 1; k <= r; k++) if (!tiene.has(`${f.id}#${k}`)) faltan.push([f.id, k]);
  }
  for (const e of m.especiales) if (!tiene.has(`esp:${e}#1`)) faltan.push([`esp:${e}`, 1]);
  const fuego = nivelDe(m.puntos).n;
  for (const k of FUEGO_CON_PIEZAS) if (k <= fuego && !tiene.has(`fuego#${k}`)) faltan.push(["fuego", k]);
  let filas = ya as Fila[];
  if (faltan.length) {
    const { rows: puestas } = await pool.query(
      `INSERT INTO academia_logros (user_id, logro, rango, inicial)
       SELECT $1, x.l, x.r, x.i FROM unnest($2::text[], $3::int[], $4::bool[]) AS x(l, r, i)
       ON CONFLICT DO NOTHING
       RETURNING logro, rango, ganado_at, visto_at, inicial`,
      [userId, faltan.map((f) => f[0]), faltan.map((f) => f[1]), faltan.map((f) => inicialDe(f[0]))],
    );
    filas = filas.concat(puestas as Fila[]);
  }
  if (primera) {
    await pool.query(
      `INSERT INTO academia_personajes (user_id, logros_at) VALUES ($1, now())
       ON CONFLICT (user_id) DO UPDATE SET logros_at = COALESCE(academia_personajes.logros_at, now())`,
      [userId],
    );
  }
  const abiertos = abiertosDe(filas);
  const ganadosDe = (id: string) =>
    filas.filter((f) => f.logro === id).map((f) => ({ rango: Number(f.rango), at: iso(f.ganado_at) })).sort((a, b) => a.rango - b.rango);
  const sinVer = filas.filter((f) => !f.visto_at);
  const nivel = nivelDe(m.puntos);
  return {
    familias: FAMILIAS_LOGRO.map((f) => ({ id: f.id, valor: m.valores[f.id] ?? 0, rango: abiertos.rangos[f.id] ?? 0, ganados: ganadosDe(f.id) })),
    especiales: ESPECIALES_LOGRO.map((e) => {
      const f = filas.find((x) => x.logro === `esp:${e.id}`);
      const c = m.caminos[e.id];
      return { id: e.id, at: f ? iso(f.ganado_at) : null, ...(!f && c ? { lleva: c[0], de: c[1] } : {}) };
    }),
    fuego: { n: nivel.n, nombre: nivel.nombre, puntos: m.puntos },
    personaje: personajeQueSeVe(pj[0]?.piezas, abiertos),
    auto: esAuto(pj[0]?.piezas),
    aspecto: aspectoQueSeVe(pj[0]?.aspecto, abiertos, {
      lecciones: m.valores.lector, materias: m.valores.materias, niveles: m.valores.niveles,
    }),
    aspectoAuto: aspectoAuto(pj[0]?.aspecto),
    vitrina: normalizarVitrina(pj[0]?.vitrina, abiertos.rangos, abiertos.especiales),
    nuevos: nuevosDe(sinVer, abiertos),
    iniciales: sinVer.filter((f) => f.inicial && f.logro !== "fuego").length,
    total: filas.filter((f) => f.logro !== "fuego").length,
  };
}

/** Al terminar una práctica: los logros nuevos (lo que se celebra en el resultado) y cómo se ve su personaje ahora. */
export async function logrosAlTerminar(userId: number): Promise<{ nuevos: LogroNuevo[]; personaje: Personaje | null; aspecto: Aspecto | null }> {
  try {
    const r = await revisarLogros(userId);
    return { nuevos: r.nuevos, personaje: r.personaje, aspecto: r.aspecto };
  } catch (err) {
    console.error("[academia] logros, al terminar:", err);
    return { nuevos: [], personaje: null, aspecto: null };
  }
}

/** El personaje, la vitrina y cuántos logros tiene cada estudiante (para el cuadro de honor y las clasificaciones). */
/**
 * Los logros de un perfil del cuadro de honor. Si a ese alumno nunca se le contaron (no ha vuelto desde que existen),
 * se cuentan ahora, para que no diga «Todavía no tiene logros» quien ya aprobó materias; entran como iniciales y él
 * verá el aviso de bienvenida cuando vuelva.
 */
export async function logrosDePerfil(userId: number): Promise<LogrosPublicos | null> {
  try {
    const { rows } = await pool.query(`SELECT logros_at FROM academia_personajes WHERE user_id = $1`, [userId]);
    if (!rows[0]?.logros_at) await revisarLogros(userId);
  } catch (err) {
    console.error("[academia] logros del perfil:", err);
  }
  return (await logrosPublicosDe([userId])).get(userId) ?? null;
}

export async function logrosPublicosDe(ids: number[]): Promise<Map<number, LogrosPublicos>> {
  const out = new Map<number, LogrosPublicos>();
  if (!ids.length) return out;
  const [{ rows: pj }, { rows: lg }] = await Promise.all([
    pool.query(`SELECT p.user_id, p.piezas, p.vitrina, p.aspecto, ${AVANCE_COLECCION_SQL}
                FROM academia_personajes p WHERE p.user_id = ANY($1::int[])`, [ids]),
    pool.query(`SELECT user_id, logro, rango, ganado_at, visto_at, inicial FROM academia_logros WHERE user_id = ANY($1::int[])`, [ids]),
  ]);
  const porAlumno = new Map<number, Fila[]>();
  for (const f of lg as (Fila & { user_id: number })[]) {
    const k = Number(f.user_id);
    if (!porAlumno.has(k)) porAlumno.set(k, []);
    porAlumno.get(k)!.push(f);
  }
  for (const id of ids) {
    const filas = porAlumno.get(id) ?? [];
    const p = (pj as any[]).find((r) => Number(r.user_id) === id);
    if (!p && !filas.length) continue;
    const a = abiertosDe(filas);
    out.set(id, {
      personaje: personajeQueSeVe(p?.piezas, a),
      vitrina: normalizarVitrina(p?.vitrina, a.rangos, a.especiales),
      total: filas.filter((f) => f.logro !== "fuego").length,
      aspecto: aspectoQueSeVe(p?.aspecto, a, p),
    });
  }
  return out;
}

async function conCuenta(req: Request, res: Response): Promise<number | null> {
  const acceso = await accesoDe(req);
  if (!acceso.ver) {
    res.status(403).json({ message: MENSAJE_CERRADA });
    return null;
  }
  if (!acceso.userId) {
    res.status(401).json({ message: "Entra con tu cuenta." });
    return null;
  }
  return acceso.userId;
}

// (para no contar de nuevo en cada visita al salón: una vez por minuto basta para ver lo que ganó estudiando)
const revisadoAt = new Map<number, number>();

export function registerAcademiaLogrosRoutes(app: Express) {
  // «Mis logros»: todo, contado al momento.
  app.get("/api/academia/logros", async (req, res) => {
    try {
      const userId = await conCuenta(req, res);
      if (!userId) return;
      revisadoAt.set(userId, Date.now());
      res.setHeader("Cache-Control", "no-store");
      res.json(await revisarLogros(userId));
    } catch (err) {
      console.error("[academia] logros:", err);
      res.sendStatus(500);
    }
  });

  // Lo nuevo por celebrar (el salón lo pregunta al entrar).
  app.get("/api/academia/logros/nuevos", async (req, res) => {
    try {
      const userId = await conCuenta(req, res);
      if (!userId) return;
      res.setHeader("Cache-Control", "no-store");
      const antes = revisadoAt.get(userId) ?? 0;
      if (Date.now() - antes > 60_000) {
        revisadoAt.set(userId, Date.now());
        const r = await revisarLogros(userId);
        return res.json({ nuevos: r.nuevos, iniciales: r.iniciales, personaje: r.personaje, aspecto: r.aspecto });
      }
      // (todas las filas, para saber qué conjuntos quedaron completos; se celebran solo las que no ha visto)
      const { rows } = await pool.query(`SELECT logro, rango, ganado_at, visto_at, inicial FROM academia_logros WHERE user_id = $1`, [userId]);
      const todas = rows as Fila[];
      const filas = todas.filter((f) => !f.visto_at);
      res.json({
        nuevos: nuevosDe(filas, abiertosDe(todas)),
        iniciales: filas.filter((f) => f.inicial && f.logro !== "fuego").length,
        personaje: null,
        aspecto: null,
      });
    } catch (err) {
      console.error("[academia] logros nuevos:", err);
      res.sendStatus(500);
    }
  });

  // Ya los vio (se celebraron o los miró en «Mis logros»).
  app.post("/api/academia/logros/vistos", async (req, res) => {
    try {
      const userId = await conCuenta(req, res);
      if (!userId) return;
      await pool.query(`UPDATE academia_logros SET visto_at = now() WHERE user_id = $1 AND visto_at IS NULL`, [userId]);
      res.json({ ok: true });
    } catch (err) {
      console.error("[academia] logros vistos:", err);
      res.sendStatus(500);
    }
  });

  // Vestir al personaje y elegir la vitrina: solo con lo que tiene abierto.
  app.post("/api/academia/personaje", async (req, res) => {
    try {
      const userId = await conCuenta(req, res);
      if (!userId) return;
      if (frenar(`personaje:${userId}`, 250)) return res.status(429).json({ message: "Espera un momento." });
      const { rows } = await pool.query(`SELECT logro, rango, ganado_at, visto_at, inicial FROM academia_logros WHERE user_id = $1`, [userId]);
      const a = abiertosDe(rows as Fila[]);
      const { rows: hoy } = await pool.query(`SELECT piezas, vitrina FROM academia_personajes WHERE user_id = $1`, [userId]);
      const antes = hoy[0]?.piezas;
      // (si se viste solo: lo que pida el teléfono; si no lo dice, como ya estaba)
      const auto = typeof req.body?.auto === "boolean" ? req.body.auto : esAuto(antes);
      const guardado: Personaje = normalizarPersonaje(req.body?.personaje !== undefined ? req.body.personaje : antes, a);
      const personaje = auto ? vestirSolo(guardado, a) : guardado;
      const vitrina = normalizarVitrina(req.body?.vitrina !== undefined ? req.body.vitrina : hoy[0]?.vitrina, a.rangos, a.especiales);
      await pool.query(
        `INSERT INTO academia_personajes (user_id, piezas, vitrina, updated_at) VALUES ($1, $2::jsonb, $3::jsonb, now())
         ON CONFLICT (user_id) DO UPDATE SET piezas = EXCLUDED.piezas, vitrina = EXCLUDED.vitrina, updated_at = now()`,
        [userId, JSON.stringify({ ...guardado, auto }), JSON.stringify(vitrina.map((v) => v.id))],
      );
      res.setHeader("Cache-Control", "no-store");
      res.json({ personaje, vitrina, auto });
    } catch (err) {
      console.error("[academia] personaje:", err);
      res.sendStatus(500);
    }
  });

  // (9-dic) Crear y vestir al personaje 3D: hombre o mujer, piel y pelo libres; la ropa, solo lo que tiene abierto.
  // El aspecto que se ve, para el compañero de práctica: solo lee (no cuenta logros ni gasta la bienvenida).
  app.get("/api/academia/aspecto", async (req, res) => {
    try {
      const userId = await conCuenta(req, res);
      if (!userId) return;
      res.setHeader("Cache-Control", "no-store");
      res.json({ aspecto: (await logrosPublicosDe([userId])).get(userId)?.aspecto ?? null });
    } catch (err) {
      console.error("[academia] aspecto:", err);
      res.sendStatus(500);
    }
  });

  app.post("/api/academia/aspecto", async (req, res) => {
    try {
      const userId = await conCuenta(req, res);
      if (!userId) return;
      // Una cuenta en revisión conserva el acceso. Una sesión desactivada después
      // de iniciar sesión no puede modificar el perfil.
      if (estaDesactivada(req.user)) return res.status(403).json({ message: "Tu cuenta está desactivada. Si crees que es un error, escríbenos desde Contacto." });
      if (frenar(`aspecto:${userId}`, 250)) return res.status(429).json({ message: "Espera un momento." });
      const { rows } = await pool.query(`SELECT logro, rango, ganado_at, visto_at, inicial FROM academia_logros WHERE user_id = $1`, [userId]);
      const a = abiertosDe(rows as Fila[]);
      // También puede haber avance previo aunque esta sea la primera creación del personaje.
      const { rows: hoy } = await pool.query(
        `SELECT pj.aspecto, ${AVANCE_COLECCION_SQL} FROM (SELECT $1::int AS user_id) p
          LEFT JOIN academia_personajes pj ON pj.user_id = p.user_id`, [userId],
      );
      const eleccion = prepararAspecto(req.body, hoy[0].aspecto, a, hoy[0]);
      if ("error" in eleccion) return res.status(400).json({ message: eleccion.error });
      const { guardado, auto } = eleccion;
      await pool.query(
        `INSERT INTO academia_personajes (user_id, aspecto, updated_at) VALUES ($1, $2::jsonb, now())
         ON CONFLICT (user_id) DO UPDATE SET aspecto = EXCLUDED.aspecto, updated_at = now()`,
        [userId, JSON.stringify({ ...guardado, auto })],
      );
      res.setHeader("Cache-Control", "no-store");
      res.json({ aspecto: auto ? vestirSolo3D(guardado, a) : guardado, auto });
    } catch (err) {
      console.error("[academia] aspecto:", err);
      res.sendStatus(500);
    }
  });
}
