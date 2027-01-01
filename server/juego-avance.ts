/**
 * Los puntos, las misiones, los logros y la historia de cada juego (shared/mesa/avance.ts y caminos.ts), por cuenta, y las tablas
 * de clasificación. El servidor saca los hechos él mismo: contra la computadora repite la partida entera (`rejuega`), en línea
 * los anota la sala jugada por jugada (`anotarAvance`, desde server/juegos-grupo.ts), y en la historia de «¿Quién es sabio?» los
 * lleva mientras se juega (`cobrar`, con un sello). Son solo de los juegos: no dan gozo, copas ni nota.
 */
import type { Express, Request, RequestHandler, Response } from "express";
import rateLimit from "express-rate-limit";
import { pool } from "./db";
import type { NivelBot } from "@shared/mesa";
import { NUEVO, esDelCapitulo, sumar, semanaDe, type Avance, type Ganancia, type Hechos } from "@shared/mesa/avance";
import "@shared/arcade/todos";
import { MENTE } from "@shared/mente/todos";
import { elDeHoy } from "@shared/mente/temas";
import { CAMINOS } from "@shared/mesa/caminos";
import { leePartida, rejuega } from "@shared/mesa/hechos";
import { publicName } from "./games";
import { diaClave } from "./jerusalen";
import { abrirSello, type Sellado } from "./sello";
import "./juegos-preguntas"; // de aquí salen las preguntas al repetir una partida

export const JUEGO_AVANCE_SQL = `
CREATE TABLE IF NOT EXISTS "juego_avance" (
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "juego" text NOT NULL,
  "puntos" integer NOT NULL DEFAULT 0,
  "semana" text NOT NULL DEFAULT '',
  "de_semana" integer NOT NULL DEFAULT 0,
  "avance" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "nueva" jsonb,
  "huellas" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "updated_at" timestamp NOT NULL DEFAULT now(),
  PRIMARY KEY ("user_id", "juego")
);
ALTER TABLE "juego_avance" ADD COLUMN IF NOT EXISTS "marca" integer NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS "juego_avance_marca" ON "juego_avance" ("juego", "marca" DESC);
CREATE INDEX IF NOT EXISTS "juego_avance_puntos" ON "juego_avance" ("juego", "puntos" DESC);
CREATE INDEX IF NOT EXISTS "juego_avance_semana" ON "juego_avance" ("semana", "juego", "de_semana" DESC);`;

type Fila = { avance: Avance; nueva: Ganancia | null; huellas: string[] };
const TODOS = "todos";
/** El día de antes, por el calendario: restar 24 horas falla las noches en que cambia la hora. */
const ayerDe = (dia: string) => new Date(Date.parse(`${dia}T12:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
const LUGARES = 25;

/** Cambia el avance de una persona sin que dos partidas a la vez se pisen. */
async function cambia<T>(u: number, juego: string, fn: (f: Fila) => T): Promise<T> {
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    await c.query(`INSERT INTO juego_avance (user_id, juego) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [u, juego]);
    const { rows } = await c.query(`SELECT avance, nueva, huellas FROM juego_avance WHERE user_id = $1 AND juego = $2 FOR UPDATE`, [u, juego]);
    const f: Fila = { avance: { ...NUEVO, ...rows[0]?.avance }, nueva: rows[0]?.nueva ?? null, huellas: rows[0]?.huellas ?? [] };
    const r = fn(f), a = f.avance;
    await c.query(`UPDATE juego_avance SET puntos = $3, semana = $4, de_semana = $5, avance = $6, nueva = $7, huellas = $8, marca = $9, updated_at = now() WHERE user_id = $1 AND juego = $2`, [
      u, juego, a.puntos, a.semana, a.deSemana, JSON.stringify(a), f.nueva && JSON.stringify(f.nueva), JSON.stringify(f.huellas), Math.round(a.total.marca ?? 0),
    ]);
    await c.query("COMMIT");
    return r;
  } catch (err) {
    await c.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    c.release();
  }
}

/** Terminó en una sala (`nivel` null: entre personas). Lo ganado espera a que su pantalla lo muestre. */
export async function anotarAvance(u: number, juego: string, h: Hechos, nivel: NivelBot | null) {
  const c = CAMINOS[juego];
  if (!c) return;
  await cambia(u, juego, (f) => {
    const { a, g } = sumar(juego, c, f.avance, h, { dia: diaClave(), nivel });
    Object.assign(f, { avance: a, nueva: g });
  });
}

/** Suma lo que dice un sello a una cuenta. Cada sello cuenta una vez, y en una sola cuenta. */
export async function cobrar(u: number, s: Sellado): Promise<{ avance: Avance; gana: Ganancia | null } | null> {
  const c = CAMINOS[s.j], de = cobrados.get(s.x);
  if (!c || (de !== undefined && de !== u)) return null;
  cobrados.set(s.x, u);
  if (cobrados.size > 5000) cobrados.delete(cobrados.keys().next().value!);
  return cambia(u, s.j, (f) => {
    if (f.huellas.includes(s.x)) return { avance: f.avance, gana: null };
    f.huellas = [s.x, ...f.huellas].slice(0, 40);
    const { a, g } = sumar(s.j, c, f.avance, s.h, { dia: diaClave(), nivel: s.n, capitulo: s.c });
    f.avance = a;
    return { avance: a, gana: g };
  });
}
const cobrados = new Map<string, number>();
/** Las estrellas de la historia de un juego, por capítulo. */
export async function historiaDe(u: number, juego: string): Promise<number[]> {
  const { rows } = await pool.query(`SELECT avance->'historia' AS h FROM juego_avance WHERE user_id = $1 AND juego = $2`, [u, juego]);
  return Array.isArray(rows[0]?.h) ? rows[0].h.map(Number) : [];
}

/** La tabla de un juego (o de todos juntos): los primeros y mi lugar. `entre`: solo esas cuentas (mis amistades y yo). */
async function tabla(juego: string, yo: number, semana: boolean, entre: number[] | null, marcas = false) {
  const v: unknown[] = [], p = (x: unknown) => `$${v.push(x)}`;
  const donde = [juego === TODOS ? "true" : `a.juego = ${p(juego)}`, semana ? `a.semana = ${p(semanaDe(diaClave()))}` : "true", entre ? `a.user_id = ANY(${p(entre)}::int[])` : "true"].join(" AND ");
  const { rows } = await pool.query(
    `WITH s AS (
       SELECT a.user_id, sum(${marcas ? "a.marca" : semana ? "a.de_semana" : "a.puntos"})::int AS pts, max(a.updated_at) AS ultimo
         FROM juego_avance a JOIN users u ON u.id = a.user_id AND u.is_active WHERE ${donde} GROUP BY a.user_id
     ), o AS (SELECT user_id, pts, rank() OVER (ORDER BY pts DESC)::int AS puesto, row_number() OVER (ORDER BY pts DESC, ultimo) AS n FROM s WHERE pts > 0)
     SELECT o.puesto, o.pts, o.user_id, u.display_name, u.username, u.avatar_url
       FROM o JOIN users u ON u.id = o.user_id
      WHERE o.n <= ${LUGARES} OR o.user_id = ${p(yo)} ORDER BY o.n`,
    v,
  );
  return rows.map((r) => ({ puesto: Number(r.puesto), nombre: publicName(r), foto: r.avatar_url ?? null, puntos: Number(r.pts), esYo: Number(r.user_id) === yo }));
}

export function registerJuegoAvanceRoutes(app: Express) {
  const limite = rateLimit({ windowMs: 60_000, max: 40, keyGenerator: (req: Request) => `avance:${req.user?.id ?? "nadie"}`, message: { message: "Espera un momento." }, standardHeaders: true, legacyHeaders: false }) as unknown as RequestHandler;
  const con = (fn: (u: number, juego: string, req: Request, res: Response) => Promise<unknown>): RequestHandler => (req, res) => {
    if (!req.isAuthenticated()) return void res.sendStatus(401);
    const juego = String(req.params.juego ?? "");
    if (juego && juego !== TODOS && !Object.hasOwn(CAMINOS, juego)) return void res.sendStatus(404);
    res.setHeader("Cache-Control", "no-store");
    fn(req.user!.id, juego, req, res).catch((err) => {
      console.error("[avance]", err);
      if (!res.headersSent) res.sendStatus(500);
    });
  };
  // el avance de todos mis juegos
  app.get("/api/mesa/avance", con(async (u, _j, _req, res) => {
    const { rows } = await pool.query(`SELECT juego, avance FROM juego_avance WHERE user_id = $1`, [u]);
    res.json(Object.fromEntries(rows.map((r) => [r.juego, { ...NUEVO, ...r.avance }])));
  }));

  app.get("/api/mesa/avance/:juego/tabla", con(async (u, juego, req, res) => {
    let entre: number[] | null = null;
    if (req.query.de === "amigos") {
      const { rows } = await pool.query(`SELECT CASE WHEN requester_id = $1 THEN addressee_id ELSE requester_id END AS otro FROM friendships WHERE status = 'accepted' AND (requester_id = $1 OR addressee_id = $1)`, [u]);
      entre = [u, ...rows.map((r) => Number(r.otro))];
    }
    const marcas = req.query.de === "marca" && juego !== TODOS;
    res.json({ filas: await tabla(juego, u, !marcas && req.query.de !== "siempre", entre, marcas) });
  }));

  // contra la computadora: la partida entera, para repetirla
  app.post("/api/mesa/avance/:juego/partida", limite, con(async (u, juego, req, res) => {
    const s = abrirSello(req.body?.partida?.sello), cobro = s?.j === juego && (await cobrar(u, s));
    if (cobro) return res.json(cobro);
    const c = CAMINOS[juego], p = leePartida(req.body?.partida), hoy = diaClave();
    // el tablero del día (shared/mente) vale como tal ese día, y hasta el siguiente para quien lo empezó de noche
    const dia = p && typeof p.opciones.dia === "string" ? p.opciones.dia : null;
    if (p && dia) {
      const suyo = Object.hasOwn(MENTE, juego) && (dia === hoy || dia === ayerDe(hoy)) ? elDeHoy(juego, dia, String(p.opciones.l)) : null;
      // y solo con lo que trae: ni otro nivel, ni otro tema
      if (!suyo || suyo.nivel !== p.nivel || Object.entries(suyo.opciones).some(([k, v]) => p.opciones[k] !== v)) delete p.opciones.dia;
    }
    const r = c && p && rejuega(juego, p);
    if (!c || !p || !r) return res.status(400).json({ message: "Esa partida no se pudo comprobar." });
    // un capítulo solo cuenta si se jugó como pide: su nivel, sus rivales y sus opciones
    const capitulo = esDelCapitulo(c, req.body.capitulo, p) ? (req.body.capitulo as number) : null;
    const huella = `${p.semilla}:${p.cinta?.length ?? p.jugadas.length}:${p.cinta?.slice(-60) ?? JSON.stringify(p.jugadas.slice(-6))}`.slice(0, 160);
    const x = await cambia(u, juego, (f) => {
      if (f.huellas.includes(huella)) return { avance: f.avance, gana: null };
      // el del día cuenta una vez. Quien no lo resolvió ya vio cómo era: repetirlo no hace récord, y si pidió la solución, tampoco cuenta como el de hoy
      const suDia = p.opciones.dia ? `${r.h.deHoy || p.jugadas.at(-1)![1] === "me-rindo" ? "dia" : "vio"}:${dia}` : null, h = { ...r.h };
      if (suDia && f.huellas.includes(`dia:${dia}`)) Object.assign(h, { deHoy: 0, marca: 0 });
      else if (suDia && f.huellas.includes(`vio:${dia}`)) h.marca = 0;
      // las de los días van aparte: cuarenta partidas más no las borran
      const deDias = (x: string) => /^(dia|vio):/.test(x);
      f.huellas = [huella, ...f.huellas.filter((x) => !deDias(x)).slice(0, 39), ...new Set([...(suDia ? [suDia] : []), ...f.huellas.filter(deDias)].slice(0, 6))];
      const { a, g } = sumar(juego, c, f.avance, h, { dia: hoy, nivel: p.nivel, capitulo });
      f.avance = a;
      return { avance: a, gana: g };
    });
    res.json(x);
  }));

  // en línea: lo que dejó la sala, una sola vez
  app.post("/api/mesa/avance/:juego/en-linea", limite, con(async (u, juego, _req, res) => {
    if (juego === TODOS) return res.sendStatus(404);
    const x = await cambia(u, juego, (f) => {
      const gana = f.nueva;
      f.nueva = null;
      return { avance: f.avance, gana };
    });
    res.json(x);
  }));
}
