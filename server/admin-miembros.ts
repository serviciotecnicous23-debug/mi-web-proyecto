/**
 * Los miembros en el panel general (25-dic-2026), además de sus datos de siempre:
 * - GET  /api/admin/miembros/resumen          de cada cuenta: cuándo vino, cuántas notas tiene y cuándo toca hablarle;
 * - GET  /api/admin/miembros/:id/seguimiento  de una: los días en que vino y sus notas (también las de la academia);
 * - POST /api/admin/miembros/:id/notas        anotar algo, con un día para volver a hablarle si se quiere;
 * - POST /api/admin/miembros/notas/:notaId/hecho y DELETE /api/admin/miembros/notas/:notaId;
 * - POST /api/admin/miembros/excel            la lista elegida, en un libro de Excel;
 * - PUT y DELETE /api/admin/miembros/:id/origen  cómo llegó (26-dic: amigo, invitado, por medio de quién…; shared/miembros-origen.ts).
 *
 * «La última vez» sale de tres sitios: la sesión (cada visita la renueva por 30 días), las visitas anotadas
 * (server/visitas.ts) y lo último que hizo en la web. Todo esto es solo para la Administración, y lo que cambia algo queda
 * en el historial (server/historial.ts).
 */
import type { Express, Request, Response } from "express";
import { pool } from "./db";
import { asegurarTabla as asegurarBitacora } from "./academia-perfil";
import { DIA, PARTICIPACION, SEGUNDOS, isoDe } from "./admin-resumen";
import { crearExcel, TIPO_EXCEL } from "./excel";
import { PATRON_CUENTA_ELIMINADA } from "./sesiones";
import { rolAcademia } from "@shared/academia-permisos";
import { LIMITES_SEGUIMIENTO, TIPOS_SEGUIMIENTO, type TipoSeguimiento } from "@shared/academia-perfil";
import { masDias } from "@shared/admin-resumen";
import { withAccents } from "@shared/labels";
import { leerLlegada } from "@shared/de-donde-viene";
import { DIAS_CALENDARIO, estadoDe, type NotaMiembro, type ResumenMiembros, type SeguimientoMiembro } from "@shared/miembros";
import { leerOrigen, origenDeLlegada, textoCategoria, type OrigenMiembro } from "@shared/miembros-origen";
import { ROLES, administraWeb, type RolId } from "@shared/roles";
import { diaDeLaSede } from "@shared/visitas";

export const MIEMBROS_SQL = `
CREATE TABLE IF NOT EXISTS "miembros_notas" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "autor_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "tipo" text NOT NULL DEFAULT 'nota',
  "texto" text NOT NULL,
  "hablarle" text,
  "hecho_at" timestamp,
  "created_at" timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "miembros_notas_persona" ON "miembros_notas" ("user_id", "created_at" DESC);
CREATE TABLE IF NOT EXISTS "miembros_origen" (
  "user_id" integer PRIMARY KEY REFERENCES "users"("id") ON DELETE CASCADE,
  "categoria" text NOT NULL,
  "por_medio_de" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "por_medio_texto" text,
  "detalle" text,
  "automatico" boolean NOT NULL DEFAULT false,
  "fuente" text,
  "autor_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "updated_at" timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "miembros_origen_por_medio" ON "miembros_origen" ("por_medio_de");
`;

const administra = (req: Request) => req.isAuthenticated() && !req.user!.pendienteRevision && administraWeb(req.user!.role);

/** Cada vez que se supo de alguien. `solo`: el parámetro con la cuenta que se mira, o nada para mirar a todas. */
const visto = (solo?: string) =>
  [
    `SELECT (sess->'passport'->>'user')::int AS u, expire - interval '30 days' AS f FROM user_sessions WHERE sess->'passport'->>'user' ~ '^[0-9]+$'${solo ? ` AND sess->'passport'->>'user' = ${solo}::text` : ""}`,
    `SELECT user_id AS u, ultima_at AS f FROM visitas_miembros${solo ? ` WHERE user_id = ${solo}::int` : ""}`,
    ...PARTICIPACION.map(([tabla, cuando, quien = "user_id"]) => `SELECT ${quien} AS u, ${cuando} AS f FROM ${tabla} WHERE ${cuando} IS NOT NULL${solo ? ` AND ${quien} = ${solo}::int` : ""}`),
  ].join(" UNION ALL ");

/** La última vez de cada persona (o de una), en ISO. Nunca después de ahora, aunque el reloj de un aparato esté mal. */
export async function ultimasVeces(solo?: number): Promise<Map<number, string>> {
  const { rows } = await pool.query(`SELECT u, max(LEAST(${SEGUNDOS("f")}, EXTRACT(EPOCH FROM now())::float8)) AS t FROM (${visto(solo ? "$1" : undefined)}) x WHERE u IS NOT NULL GROUP BY u`, solo ? [solo] : []);
  return new Map(rows.map((r: any) => [Number(r.u), isoDe(r.t)]));
}

/** Cómo llegó cada persona (o una), con el nombre de la cuenta por medio de la cual vino. */
export async function origenes(solo?: number): Promise<Map<number, OrigenMiembro>> {
  const { rows } = await pool.query(
    `SELECT o.user_id, o.categoria, o.por_medio_de, o.por_medio_texto, o.detalle, o.automatico, o.fuente, ${SEGUNDOS("o.updated_at")} AS t,
            CASE WHEN p.id IS NULL THEN NULL WHEN p.username ~ '${PATRON_CUENTA_ELIMINADA}' THEN 'Cuenta eliminada' ELSE COALESCE(NULLIF(p.display_name, ''), p.username) END AS nombre
       FROM miembros_origen o LEFT JOIN users p ON p.id = o.por_medio_de${solo ? " WHERE o.user_id = $1" : ""}`,
    solo ? [solo] : [],
  );
  return new Map(
    (rows as any[]).map((r) => [
      Number(r.user_id),
      {
        categoria: String(r.categoria), porMedioDe: r.por_medio_de == null ? null : Number(r.por_medio_de), porMedio: r.nombre ?? r.por_medio_texto ?? null,
        detalle: r.detalle ?? null, automatico: !!r.automatico, fuente: r.fuente ?? null, fecha: isoDe(r.t),
      },
    ]),
  );
}

async function resumenDeTodos(): Promise<ResumenMiembros> {
  const ultimas = await ultimasVeces();
  const { rows } = await pool.query(`SELECT user_id, count(*)::int AS notas, min(hablarle) FILTER (WHERE hecho_at IS NULL) AS hablarle FROM miembros_notas GROUP BY user_id`);
  const llegaron = await origenes();
  const todos: ResumenMiembros = {};
  for (const [id, ultima] of ultimas) todos[id] = { ultima, notas: 0, hablarle: null };
  for (const r of rows as any[]) todos[Number(r.user_id)] = { ultima: ultimas.get(Number(r.user_id)) ?? null, notas: Number(r.notas), hablarle: r.hablarle ?? null };
  for (const [id, origen] of llegaron) todos[id] = { ...(todos[id] ?? { ultima: null, notas: 0, hablarle: null }), origen };
  return todos;
}

/**
 * Al crear una cuenta: si la persona llegó con el enlace para invitar de un miembro (server/comunidad.ts), como «Invitado»
 * por medio de esa persona; si no, si llegó desde un anuncio o una red social (lo que mandó el navegador, ya revisado aquí).
 * Se anota sola y nunca pisa lo que ya estaba.
 */
export async function anotarLlegada(userId: number, cuerpo: unknown, invitadaPor: number | null = null): Promise<void> {
  const llegada = leerLlegada(cuerpo);
  if (invitadaPor) {
    const detalle = ["Con su enlace para invitar", llegada ? origenDeLlegada(llegada).detalle : ""].filter(Boolean).join(" · ");
    await pool.query(
      `INSERT INTO miembros_origen (user_id, categoria, por_medio_de, detalle, automatico, fuente) VALUES ($1, 'invitado', $2, $3, true, 'invitacion') ON CONFLICT (user_id) DO NOTHING`,
      [userId, invitadaPor, detalle],
    );
    return;
  }
  if (!llegada) return;
  const { categoria, detalle, fuente } = origenDeLlegada(llegada);
  await pool.query(
    `INSERT INTO miembros_origen (user_id, categoria, detalle, automatico, fuente) VALUES ($1, $2, $3, true, $4) ON CONFLICT (user_id) DO NOTHING`,
    [userId, categoria, detalle, fuente],
  );
}

async function seguimientoDe(id: number, veAcademia: boolean): Promise<SeguimientoMiembro> {
  const hoy = diaDeLaSede();
  const desde = masDias(hoy, 1 - DIAS_CALENDARIO);
  const { rows: dias } = await pool.query(`SELECT DISTINCT dia FROM (SELECT ${DIA("f")} AS dia FROM (${visto("$1")}) x) y WHERE dia BETWEEN $2 AND $3 ORDER BY dia`, [id, desde, hoy]);
  const autor = `COALESCE(NULLIF(a.display_name, ''), a.username, 'La Administración') AS autor`;
  const { rows: suyas } = await pool.query(
    `SELECT n.id, n.tipo, n.texto, n.hablarle, ${SEGUNDOS("n.hecho_at")} AS hecho, ${SEGUNDOS("n.created_at")} AS t, ${autor}
       FROM miembros_notas n LEFT JOIN users a ON a.id = n.autor_id WHERE n.user_id = $1 ORDER BY n.created_at DESC, n.id DESC LIMIT 200`,
    [id],
  );
  // la bitácora de la academia la ve quien la administra, como en el perfil del alumno
  if (veAcademia) await asegurarBitacora();
  const deLaAcademia = veAcademia
    ? (await pool.query(`SELECT n.id, n.tipo, n.texto, ${SEGUNDOS("n.created_at")} AS t, ${autor} FROM academia_seguimiento n LEFT JOIN users a ON a.id = n.autor_id WHERE n.alumno_id = $1 ORDER BY n.created_at DESC LIMIT 100`, [id])).rows
    : [];
  const nota = (r: any, academia: boolean): NotaMiembro => ({
    id: Number(r.id), tipo: r.tipo as TipoSeguimiento, texto: String(r.texto), autor: String(r.autor), fecha: isoDe(r.t), hablarle: r.hablarle ?? null, hecho: r.hecho != null ? isoDe(r.hecho) : null, academia,
  });
  return {
    hoy, ultima: (await ultimasVeces(id)).get(id) ?? null, dias: dias.map((d: any) => String(d.dia)),
    notas: [...suyas.map((r: any) => nota(r, false)), ...deLaAcademia.map((r: any) => nota(r, true))].sort((a, b) => b.fecha.localeCompare(a.fecha)),
  };
}

export type PedidoNota = { tipo: TipoSeguimiento; texto: string; hablarle: string | null };
/** Lo que se quiere anotar, revisado; o la frase de lo que está mal. */
export function leerNota(cuerpo: any, hoy: string): PedidoNota | string {
  const tipo = String(cuerpo?.tipo ?? "nota") as TipoSeguimiento;
  if (!TIPOS_SEGUIMIENTO.some((t) => t.id === tipo)) return "Elige qué fue: nota, llamada, mensaje, visita, reunión u oración.";
  const texto = typeof cuerpo?.texto === "string" ? cuerpo.texto.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, LIMITES_SEGUIMIENTO.max) : "";
  if (texto.length < LIMITES_SEGUIMIENTO.min) return `Escribe qué pasó (al menos ${LIMITES_SEGUIMIENTO.min} letras).`;
  const dia = cuerpo?.hablarle || null;
  if (dia !== null) {
    const real = typeof dia === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dia) && !Number.isNaN(Date.parse(`${dia}T12:00:00Z`)) && new Date(`${dia}T12:00:00Z`).toISOString().startsWith(dia);
    if (!real || dia < hoy || dia > masDias(hoy, 366)) return "Elige un día desde hoy y hasta dentro de un año.";
  }
  return { tipo, texto, hablarle: dia };
}

async function libroDeMiembros(ids: number[]): Promise<Buffer> {
  const { rows } = await pool.query(
    `SELECT u.id, u.username, u.display_name, u.email, u.phone, u.country, u.role, u.cargo, u.is_active, u.pendiente_revision, u.email_verified, ${SEGUNDOS("u.created_at")} AS alta, a.matricula, a.nivel
       FROM users u LEFT JOIN academia_alumnos a ON a.user_id = u.id AND a.matricula IS NOT NULL
      WHERE u.id = ANY($1::int[]) AND u.username !~ '${PATRON_CUENTA_ELIMINADA}'`,
    [ids],
  );
  const ultimas = await ultimasVeces();
  const llegaron = await origenes();
  const lugar = new Map(ids.map((id, i) => [id, i]));
  const COMO = { activa: "Activa", revision: "En revisión", desactivada: "Desactivada" } as const;
  return crearExcel([{
    nombre: "Miembros",
    columnas: [
      { titulo: "Nombre", ancho: 30 }, { titulo: "Usuario", ancho: 20 }, { titulo: "Correo", ancho: 32 }, { titulo: "Teléfono", ancho: 20 }, { titulo: "País", ancho: 18 }, { titulo: "Rol", ancho: 26 }, { titulo: "Cargo", ancho: 20 },
      { titulo: "Cuenta", ancho: 14 }, { titulo: "Correo confirmado", ancho: 20 }, { titulo: "Se registró", ancho: 14 }, { titulo: "Vino por última vez", ancho: 20 }, { titulo: "Matrícula de la academia", ancho: 25 }, { titulo: "Nivel", ancho: 9 },
      { titulo: "Cómo llegó", ancho: 18 }, { titulo: "Por medio de", ancho: 24 }, { titulo: "Detalle de cómo llegó", ancho: 36 },
    ],
    filas: (rows as any[])
      .sort((a, b) => lugar.get(Number(a.id))! - lugar.get(Number(b.id))!)
      .map((u) => [
        u.display_name || u.username, u.username, u.email, u.phone, u.country ? withAccents(u.country) : "", ROLES[u.role as RolId] ?? u.role, u.cargo ? withAccents(u.cargo) : "",
        COMO[estadoDe({ isActive: u.is_active, pendienteRevision: u.pendiente_revision })], u.email ? (u.email_verified ? "Sí" : "No") : "", u.alta != null ? new Date(Number(u.alta) * 1000) : null,
        ultimas.has(Number(u.id)) ? new Date(ultimas.get(Number(u.id))!) : null, u.matricula, u.matricula && u.nivel != null ? Number(u.nivel) : null,
        textoCategoria(llegaron.get(Number(u.id))?.categoria), llegaron.get(Number(u.id))?.porMedio ?? "", llegaron.get(Number(u.id))?.detalle ?? "",
      ]),
  }]);
}

const numero = (v: unknown) => (/^\d{1,9}$/.test(String(v)) ? Number(v) : 0);

export function registerAdminMiembrosRoutes(app: Express) {
  /** Solo la Administración, sin guardar en el navegador y con una frase clara si algo falla. */
  const ruta = (que: string, hacer: (req: Request, res: Response) => Promise<unknown>) => async (req: Request, res: Response) => {
    if (!administra(req)) return res.sendStatus(403);
    res.setHeader("Cache-Control", "no-store");
    try {
      await hacer(req, res);
    } catch (err) {
      console.error(`[miembros] ${que}:`, err);
      if (!res.headersSent) res.status(500).json({ message: "No se pudo. Prueba otra vez." });
    }
  };

  app.get("/api/admin/miembros/resumen", ruta("resumen", async (_req, res) => res.json(await resumenDeTodos())));

  app.get("/api/admin/miembros/:id/seguimiento", ruta("seguimiento", async (req, res) => {
    const id = numero(req.params.id);
    if (!id) return res.status(404).json({ message: "No existe esa cuenta." });
    res.json(await seguimientoDe(id, rolAcademia(req.user!.role) === "direccion"));
  }));

  app.post("/api/admin/miembros/:id/notas", ruta("anotar", async (req, res) => {
    const nota = leerNota(req.body, diaDeLaSede());
    if (typeof nota === "string") return res.status(400).json({ message: nota });
    const { rows } = await pool.query(
      `INSERT INTO miembros_notas (user_id, autor_id, tipo, texto, hablarle) SELECT id, $2::int, $3, $4, $5 FROM users WHERE id = $1 AND username !~ '${PATRON_CUENTA_ELIMINADA}' RETURNING id`,
      [numero(req.params.id), req.user!.id, nota.tipo, nota.texto, nota.hablarle],
    );
    if (!rows[0]) return res.status(404).json({ message: "No existe esa cuenta." });
    res.status(201).json({ id: Number(rows[0].id) });
  }));

  app.post("/api/admin/miembros/notas/:notaId/hecho", ruta("recordatorio", async (req, res) => {
    const { rowCount } = await pool.query(`UPDATE miembros_notas SET hecho_at = ${req.body?.hecho === false ? "NULL" : "now()"} WHERE id = $1 AND hablarle IS NOT NULL`, [numero(req.params.notaId)]);
    if (!rowCount) return res.status(404).json({ message: "Ese recordatorio ya no está." });
    res.json({ ok: true });
  }));

  app.delete("/api/admin/miembros/notas/:notaId", ruta("borrar una nota", async (req, res) => {
    const { rowCount } = await pool.query(`DELETE FROM miembros_notas WHERE id = $1`, [numero(req.params.notaId)]);
    if (!rowCount) return res.status(404).json({ message: "Esa nota ya no está." });
    res.json({ ok: true });
  }));

  // cómo llegó (shared/miembros-origen.ts): lo anotado a mano reemplaza lo que haya anotado la web
  app.put("/api/admin/miembros/:id/origen", ruta("cómo llegó", async (req, res) => {
    const id = numero(req.params.id);
    const o = leerOrigen(req.body);
    if (typeof o === "string") return res.status(400).json({ message: o });
    if (o.porMedioDe === id) return res.status(400).json({ message: "Una persona no puede llegar por medio de sí misma." });
    if (o.porMedioDe) {
      const { rows } = await pool.query(`SELECT 1 FROM users WHERE id = $1 AND username !~ '${PATRON_CUENTA_ELIMINADA}'`, [o.porMedioDe]);
      if (!rows[0]) return res.status(400).json({ message: "No se encontró a esa persona." });
    }
    const { rows } = await pool.query(
      `INSERT INTO miembros_origen (user_id, categoria, por_medio_de, por_medio_texto, detalle, automatico, autor_id, updated_at)
         SELECT id, $2, $3, $4, $5, false, $6::int, now() FROM users WHERE id = $1 AND username !~ '${PATRON_CUENTA_ELIMINADA}'
       ON CONFLICT (user_id) DO UPDATE SET categoria = EXCLUDED.categoria, por_medio_de = EXCLUDED.por_medio_de, por_medio_texto = EXCLUDED.por_medio_texto,
         detalle = EXCLUDED.detalle, automatico = false, autor_id = EXCLUDED.autor_id, updated_at = now()
       RETURNING user_id`,
      [id, o.categoria, o.porMedioDe, o.porMedioTexto, o.detalle, req.user!.id],
    );
    if (!rows[0]) return res.status(404).json({ message: "No existe esa cuenta." });
    res.json((await origenes(id)).get(id) ?? null);
  }));

  app.delete("/api/admin/miembros/:id/origen", ruta("quitar cómo llegó", async (req, res) => {
    const { rowCount } = await pool.query(`DELETE FROM miembros_origen WHERE user_id = $1`, [numero(req.params.id)]);
    if (!rowCount) return res.status(404).json({ message: "No tenía anotado cómo llegó." });
    res.json({ ok: true });
  }));

  app.post("/api/admin/miembros/excel", ruta("excel", async (req, res) => {
    const ids = [...new Set((Array.isArray(req.body?.ids) ? req.body.ids : []).map(numero).filter(Boolean))].slice(0, 20_000) as number[];
    if (!ids.length) return res.status(400).json({ message: "Elige al menos a una persona." });
    const libro = await libroDeMiembros(ids);
    res.setHeader("Content-Type", TIPO_EXCEL);
    res.setHeader("Content-Disposition", `attachment; filename="miembros-${diaDeLaSede()}.xlsx"`);
    res.send(libro);
  }));
}
