/**
 * La revisión de las prácticas finales que no llegaron a 100 (27-dic-2026; docs/academia-panel.md, «Las prácticas
 * finales»). Entran solas en «Pendientes»; la Administración ve qué respondió el alumno y qué se esperaba
 * (server/academia-practicas-hoja.ts), da por bueno lo que el corrector no reconoció o deja la nota como está.
 *
 * - La nota nunca baja de la que sacó. Si se equivocó al subirla, la puede volver a poner como estaba, y la materia vuelve
 *   a como estaba antes de subirla (`materia_antes`), nunca más abajo.
 * - Al alumno no le llega ningún aviso ni ve que se revisó: solo su nota, como quede.
 * - Lo que cambia se recalcula en cadena (la práctica final, sus estrellas y medallas, la materia, el nivel y la
 *   especialidad) y queda en el historial de la academia.
 */
import type { Express, Request } from "express";
import { pool } from "./db";
import { ESPECIALIDADES, NIVELES, leccionPorId, materiaPorId, type MateriaDef } from "@shared/academia";
import type { ResultadoRevision } from "@shared/academia-direccion";
import { estrellasDe } from "@shared/practicas";
import {
  claveParte, lePerdio, notaConAjustes,
  type PracticaFinalFila, type PracticaFinalHoja, type PracticasFinalesPanel, type ResultadoPracticaFinal, type RevisarPracticaFinal,
} from "@shared/academia-practica-final";
import { revisaLoSuyo } from "@shared/academia-permisos";
import { enFila, frenar, recalcularMateria } from "./academia-comun";
import { permisoDe } from "./academia-direccion";
import { MENSAJE_PROPIO, fraseMateria, reconsiderarEspecialidad, reconsiderarMateria, reconsiderarNivel, registrar } from "./academia-revision";
import { medallasNuevas } from "./academia-practicas";
import { FINALES_POR_REVISAR, practicasCuentan } from "./academia-practicas-nota";
import { hojaDe, type RespuestaGuardada } from "./academia-practicas-hoja";
import type { EstadoItem } from "./academia-practicas-calificar";

/** Lo que decidió la Administración en cada práctica final (aditivo; se borra con la cuenta y con su intento). */
export const FINALES_SQL = `
CREATE TABLE IF NOT EXISTS academia_practicas_revisiones (
  intento_id integer PRIMARY KEY REFERENCES academia_practicas_intentos(id) ON DELETE CASCADE,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  materia_id text NOT NULL,
  nota_auto integer NOT NULL,
  nota_final integer NOT NULL,
  buenas jsonb NOT NULL DEFAULT '[]'::jsonb,
  motivo text NOT NULL DEFAULT '',
  materia_antes jsonb,
  revisada_por integer,
  revisada_at timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS academia_practicas_revisiones_fecha ON academia_practicas_revisiones (revisada_at);
CREATE INDEX IF NOT EXISTS academia_practicas_revisiones_alumno ON academia_practicas_revisiones (user_id, materia_id);
CREATE INDEX IF NOT EXISTS academia_practicas_respuestas_intento ON academia_practicas_respuestas (intento_id);
`;

const iso = (v: unknown) => (v ? new Date(v as string).toISOString() : null);
const limpio = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const grupoDe = (m: MateriaDef | undefined) => (m?.nivel ? `Nivel ${m.nivel}` : ESPECIALIDADES.find((e) => e.id === m?.especialidad)?.nombre ?? "");
/** Cuántas trae la lista de una vez (la más reciente primero). */
const DE_UNA_VEZ = 200;

/** Las filas de unas prácticas finales. `de` es una consulta con las columnas del intento y de su revisión. */
async function filas(de: string, params: unknown[], orden: string, limite: number): Promise<{ filas: PracticaFinalFila[]; total: number }> {
  const { rows } = await pool.query(
    `SELECT f.id, f.user_id, f.materia_id, f.puntaje, f.terminado_at, f.nota_final, f.motivo, f.revisada_at, count(*) OVER ()::int AS total,
            jsonb_array_length(f.items) AS de,
            (SELECT count(*)::int FROM jsonb_array_elements(f.items) y WHERE COALESCE((y->>'puntaje')::numeric, 0) < 0.995) AS con_fallo,
            EXISTS (SELECT 1 FROM academia_practicas_respuestas s WHERE s.intento_id = f.id AND s.puntaje < 0.995 AND jsonb_typeof(s.respuesta->'texto') = 'string') AS escrita,
            i.nombres, i.apellidos, u.display_name, u.username, a.matricula, rv.display_name AS rev_nombre, rv.username AS rev_usuario
       FROM (${de}) f
       JOIN users u ON u.id = f.user_id
       LEFT JOIN academia_inscripciones i ON i.user_id = f.user_id
       LEFT JOIN academia_alumnos a ON a.user_id = f.user_id
       LEFT JOIN users rv ON rv.id = f.revisada_por
      ORDER BY ${orden} LIMIT ${limite}`,
    params,
  );
  return {
    total: Number((rows as any[])[0]?.total ?? 0),
    filas: (rows as any[]).map((r) => {
      const m = materiaPorId(String(r.materia_id));
      return {
        id: Number(r.id),
        alumno: { userId: Number(r.user_id), nombre: r.nombres ? `${r.nombres} ${r.apellidos ?? ""}`.trim() : String(r.display_name || r.username || "Alumno"), matricula: r.matricula ?? null },
        materia: { id: String(r.materia_id), titulo: m?.titulo ?? String(r.materia_id), grupo: grupoDe(m) },
        nota: Number(r.puntaje),
        notaFinal: r.nota_final == null ? null : Number(r.nota_final),
        fecha: iso(r.terminado_at)!,
        conFallo: Number(r.con_fallo),
        de: Number(r.de),
        escrita: !!r.escrita,
        revision: r.revisada_at ? { por: String(r.rev_nombre || r.rev_usuario || "La Administración"), fecha: iso(r.revisada_at)!, motivo: r.motivo ?? "" } : null,
      };
    }),
  };
}

/** Un intento de práctica final con su revisión, si la tiene (las mismas columnas que `FINALES_QUE_CUENTAN`). */
const UN_INTENTO = `SELECT i.id, i.user_id, i.materia_id, i.puntaje, i.terminado_at, i.items, r.nota_final, r.buenas, r.motivo, r.revisada_por, r.revisada_at
  FROM academia_practicas_intentos i LEFT JOIN academia_practicas_revisiones r ON r.intento_id = i.id
 WHERE i.modo = 'mision' AND NOT i.prueba AND i.terminado_at IS NOT NULL AND i.puntaje IS NOT NULL`;

async function panelDeFinales(): Promise<PracticasFinalesPanel> {
  const [pendientes, revisadas] = await Promise.all([
    filas(FINALES_POR_REVISAR, [], "f.terminado_at DESC, f.id DESC", DE_UNA_VEZ),
    filas(`${UN_INTENTO} AND r.revisada_at IS NOT NULL`, [], "f.revisada_at DESC", 30),
  ]);
  return { pendientes: pendientes.filas, total: pendientes.total, revisadas: revisadas.filas };
}

const leccionDe = (id: string) => {
  const l = leccionPorId(id);
  return { n: l ? l.indice + 1 : null, titulo: l?.leccion.titulo ?? id };
};

/** Las actividades de un intento con lo que respondió en cada una. */
async function actividadesDelIntento(id: number, items: EstadoItem[]) {
  const { rows } = await pool.query(`SELECT leccion_id, clave, paso, respuesta FROM academia_practicas_respuestas WHERE intento_id = $1 ORDER BY id`, [id]);
  const respuestas: RespuestaGuardada[] = (rows as any[]).map((r) => ({
    leccion: String(r.leccion_id),
    // (la clave es «lección:actividad»)
    actividad: String(r.clave).slice(String(r.leccion_id).length + 1),
    paso: Number(r.paso),
    respuesta: r.respuesta,
  }));
  return hojaDe(items, respuestas, leccionDe);
}

/** Cómo estaban la materia, su nivel y su especialidad antes de que la Administración subiera la práctica: el piso si después la corrige. */
type MateriaAntes = { aprobada: boolean; base: number | null; nivel: boolean; especialidad: boolean };
type Intento = { id: number; user_id: number; materia_id: string; puntaje: number; items: EstadoItem[]; nota_final: number | null; buenas: string[] | null };
async function intentoFinal(id: number): Promise<Intento | null> {
  const { rows } = await pool.query(`${UN_INTENTO} AND i.id = $1`, [id]);
  const r = rows[0] as any;
  return r ? { id: Number(r.id), user_id: Number(r.user_id), materia_id: String(r.materia_id), puntaje: Number(r.puntaje), items: r.items, nota_final: r.nota_final == null ? null : Number(r.nota_final), buenas: r.buenas ?? null } : null;
}

async function hojaCompleta(id: number): Promise<PracticaFinalHoja | null> {
  const x = await intentoFinal(id);
  if (!x) return null;
  const [{ filas: [fila] }, actividades] = await Promise.all([filas(`${UN_INTENTO} AND i.id = $1`, [id], "f.id", 1), actividadesDelIntento(id, x.items)]);
  return { ...fila, actividades, buenas: (x.buenas ?? []).map(String) };
}

// ---------------------------------------------------------------- guardar lo decidido

/** La mejor nota de sus prácticas finales de la materia, con lo que dejó la Administración. */
async function mejorFinal(userId: number, materiaId: string): Promise<number> {
  const { rows } = await pool.query(`SELECT max(COALESCE(x.nota_final, x.puntaje))::int AS mejor FROM (${UN_INTENTO} AND i.user_id = $1 AND i.materia_id = $2) x`, [userId, materiaId]);
  return Number(rows[0]?.mejor ?? 0);
}

async function materiaDe(userId: number, m: MateriaDef): Promise<MateriaAntes | null> {
  const { rows } = await pool.query(
    `SELECT estado, nota, nota_base, extra,
            EXISTS (SELECT 1 FROM academia_niveles WHERE user_id = $1 AND nivel = $3 AND completado_at IS NOT NULL) AS nivel,
            EXISTS (SELECT 1 FROM academia_certificados WHERE user_id = $1 AND tipo = 'especialidad' AND ref = $4 AND revocado_at IS NULL) AS especialidad
       FROM academia_materias WHERE user_id = $1 AND materia_id = $2`,
    [userId, m.id, m.nivel ?? 0, m.especialidad ?? ""],
  );
  const r = rows[0];
  if (!r) return null;
  const base = r.nota_base ?? (r.nota == null ? null : Number(r.nota) - Number(r.extra ?? 0));
  return { aprobada: r.estado === "aprobada", base: base == null ? null : Number(base), nivel: !!r.nivel, especialidad: !!r.especialidad };
}

/** Lo que cambia al moverse la práctica final: su mejor nota, sus estrellas y medallas, la materia, el nivel y la especialidad. */
async function mover(userId: number, m: MateriaDef, desde: number, hasta: number, piso: MateriaAntes | null): Promise<string[]> {
  await pool.query(
    `UPDATE academia_practicas_lecciones SET mejor = $3, estrellas = $4, updated_at = now() WHERE user_id = $1 AND leccion_id = $2`,
    [userId, `mision:${m.id}`, hasta, estrellasDe(true, hasta)],
  );
  if (hasta > desde) await medallasNuevas(userId, m.id);
  // (sin la fila de la materia no se recalcula nada: hacerlo la volvería a inscribir)
  const ahora = await materiaDe(userId, m);
  if (!ahora || !(await practicasCuentan(userId, m))) return [];
  const motivo = "Se corrigió la nota de su práctica final.";
  let materia: NonNullable<ResultadoRevision["materia"]>;
  if (hasta > desde || (ahora.aprobada && piso?.aprobada)) {
    // al subir, el recálculo de siempre, que nunca le baja la nota a quien ya aprobó. Al corregir lo que se había subido, si
    // ya la tenía aprobada, el piso vuelve a ser la nota de entonces: no se le quita nada de lo suyo
    if (hasta < desde && piso?.base != null) await pool.query(`UPDATE academia_materias SET nota_base = $3 WHERE user_id = $1 AND materia_id = $2`, [userId, m.id, piso.base]);
    const r = await recalcularMateria(userId, m);
    materia = { nota: r.nota, aprobada: r.aprobada || ahora.aprobada, cambio: r.aprobada && !ahora.aprobada ? "aprobada" : null };
  } else materia = await reconsiderarMateria(userId, m, motivo);
  const partes = [materia.aprobada && !materia.cambio ? `La nota de la materia es ${materia.nota} (aprobada).` : fraseMateria(materia)];
  // el nivel y la especialidad: se completan si con esto ya cumple. Se reabren solo si la materia deja de estar aprobada y
  // no estaban completos antes de subirla
  const seQuito = materia.cambio === "desaprobada";
  const nv = m.nivel ? NIVELES[m.nivel - 1] : null;
  const nivel = nv ? await reconsiderarNivel(userId, nv, motivo, seQuito && !piso?.nivel) : null;
  if (nivel === "completo") partes.push(`El Nivel ${nv!.n} quedó completo.`);
  if (nivel === "reabierto") partes.push(`El Nivel ${nv!.n} ya no está completo y su certificado quedó revocado.`);
  const e = ESPECIALIDADES.find((x) => x.id === m.especialidad);
  const especialidad = e ? await reconsiderarEspecialidad(userId, e, motivo, seQuito && !piso?.especialidad) : null;
  if (especialidad === "completa") partes.push("La especialidad quedó completa.");
  if (especialidad === "reabierta") partes.push("La especialidad ya no está completa y su certificado quedó revocado.");
  return partes;
}

async function guardar(req: Request, por: { userId: number; role: string }, id: number, pide: RevisarPracticaFinal): Promise<{ error: number; message: string } | ResultadoPracticaFinal> {
  const quien = await intentoFinal(id);
  if (!quien) return { error: 404, message: "No existe esa práctica final." };
  if (quien.user_id === por.userId && !revisaLoSuyo(por.role)) return { error: 403, message: MENSAJE_PROPIO };
  const m = materiaPorId(quien.materia_id);
  if (!m) return { error: 409, message: "Esa materia ya no existe." };
  // (en la fila del alumno: si en ese momento termina otra práctica, una espera a la otra)
  return enFila(quien.user_id, async () => {
    const x = (await intentoFinal(id))!;
    const actividades = await actividadesDelIntento(id, x.items);
    const pedidas = new Set((Array.isArray(pide.buenas) ? pide.buenas : []).map(String));
    const buenas = actividades.flatMap((a) => a.partes.filter((p) => lePerdio(p) && a.aviso !== "sin-terminar" && pedidas.has(claveParte(a.n, p.k))).map((p) => claveParte(a.n, p.k)));
    const aMano = pide.nota != null;
    const nota = aMano ? Number(pide.nota) : notaConAjustes(x.puntaje, actividades, new Set(buenas));
    if (!Number.isInteger(nota) || nota < x.puntaje || nota > 100) return { error: 400, message: `La nota va de ${x.puntaje} (la que sacó) a 100.` };
    const motivo = limpio(pide.motivo, 300);
    const antes = x.nota_final ?? x.puntaje;
    const { rows: g } = await pool.query(`SELECT mejor FROM academia_practicas_lecciones WHERE user_id = $1 AND leccion_id = $2`, [x.user_id, `mision:${m.id}`]);
    const guardada = g[0]?.mejor == null ? null : Number(g[0].mejor);
    const mejorAntes = await mejorFinal(x.user_id, m.id);
    // (mientras está subida se conserva cómo estaba la materia antes de subirla)
    const { rows: g2 } = await pool.query(
      `INSERT INTO academia_practicas_revisiones AS r (intento_id, user_id, materia_id, nota_auto, nota_final, buenas, motivo, revisada_por, materia_antes)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9::jsonb)
       ON CONFLICT (intento_id) DO UPDATE SET nota_final = EXCLUDED.nota_final, buenas = EXCLUDED.buenas, motivo = EXCLUDED.motivo, revisada_por = EXCLUDED.revisada_por, revisada_at = now(),
         materia_antes = CASE WHEN r.nota_final > r.nota_auto THEN r.materia_antes ELSE EXCLUDED.materia_antes END
       RETURNING materia_antes`,
      [id, x.user_id, m.id, x.puntaje, nota, JSON.stringify(buenas), motivo, por.userId, JSON.stringify(await materiaDe(x.user_id, m))],
    );
    // (una mejor nota más alta que las de sus intentos es de antes de que se guardara cada intento: se respeta)
    const mejor = Math.max(await mejorFinal(x.user_id, m.id), guardada != null && guardada > mejorAntes ? guardada : 0);
    const cadena = guardada != null && mejor !== guardada ? await mover(x.user_id, m, guardada, mejor, (g2[0]?.materia_antes ?? null) as MateriaAntes | null) : [];
    const dadas = !aMano && buenas.length ? ` Dio por ${buenas.length === 1 ? "buena 1 respuesta" : `buenas ${buenas.length} respuestas`}.` : aMano && nota > x.puntaje ? " Puso la nota a mano." : "";
    const texto =
      nota === antes
        ? `Dejó en ${nota} la práctica final de «${m.titulo}».`
        : `${nota > antes ? "Subió" : "Bajó"} la práctica final de «${m.titulo}» de ${antes} a ${nota}.${dadas}`;
    await registrar(req, "academia.practica-final", x.user_id, [texto, ...cadena].join(" "), motivo || null);
    const { filas: [fila] } = await filas(`${UN_INTENTO} AND i.id = $1`, [id], "f.id", 1);
    return { fila, subio: nota > antes, mensaje: [nota === antes ? `Se quedó en ${nota}.` : `Quedó en ${nota} (tenía ${antes}).`, ...cadena].join(" ") };
  });
}

// ---------------------------------------------------------------- las rutas

export function registerAcademiaFinalesRoutes(app: Express) {
  // Las prácticas finales sin 100 que esperan y las revisadas hace poco.
  app.get("/api/academia/direccion/finales", async (req, res) => {
    try {
      if (!(await permisoDe(req, res, "revisar"))) return;
      res.setHeader("Cache-Control", "no-store");
      res.json(await panelDeFinales());
    } catch (err) {
      console.error("[academia] prácticas finales:", err);
      res.sendStatus(500);
    }
  });

  // Una, con cada actividad: qué se le preguntó, qué respondió y qué se esperaba.
  app.get("/api/academia/direccion/finales/:intentoId", async (req, res) => {
    try {
      if (!(await permisoDe(req, res, "revisar"))) return;
      const id = Number(req.params.intentoId);
      const hoja = Number.isInteger(id) && id > 0 ? await hojaCompleta(id) : null;
      if (!hoja) return res.status(404).json({ message: "No existe esa práctica final." });
      res.setHeader("Cache-Control", "no-store");
      res.json(hoja);
    } catch (err) {
      console.error("[academia] práctica final:", err);
      res.sendStatus(500);
    }
  });

  // Dejar la nota o subirla (y recalcular en cadena). Al alumno no le llega ningún aviso.
  app.post("/api/academia/direccion/finales/:intentoId", async (req, res) => {
    try {
      const p = await permisoDe(req, res, "revisar");
      if (!p) return;
      const id = Number(req.params.intentoId);
      if (!Number.isInteger(id) || id <= 0) return res.status(404).json({ message: "No existe esa práctica final." });
      if (frenar(`afin:${p.userId}`, 400)) return res.status(429).json({ message: "Espera un momento." });
      const out = await guardar(req, p, id, (req.body ?? {}) as RevisarPracticaFinal);
      if ("error" in out) return res.status(out.error).json({ message: out.message });
      res.setHeader("Cache-Control", "no-store");
      res.json(out);
    } catch (err) {
      console.error("[academia] revisar práctica final:", err);
      res.sendStatus(500);
    }
  });
}
