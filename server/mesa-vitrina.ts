/**
 * Las colecciones de los juegos de mesa (shared/mesa/colecciones.ts): qué piezas tiene cada cuenta y cuáles usa. Aquí se decide
 * cada pieza que se gana: contra la computadora, repitiendo la partida entera jugada por jugada con las reglas del juego; en
 * línea, mirando la partida que la sala ya anotó. Son solo para verse: no dan gozo ni copas.
 */
import type { Express, Request, RequestHandler, Response } from "express";
import rateLimit from "express-rate-limit";
import { pool } from "./db";
import { MESAS } from "@shared/mesa/index";
import { esNivelBot, jugadaValida, nombreDeBot, opcionesElegidas, type AsientoMesa, type NivelBot } from "@shared/mesa";
import { CLASICA, JUGADAS_MINIMAS, PIEZAS_POR_DIA, VITRINAS, piezaQueToca, type MiVitrina } from "@shared/mesa/colecciones";
import { azarDeJugada, type PartidaJugada } from "@shared/mesa/repetir";
import { diaClave } from "./jerusalen";

export const MESA_VITRINA_SQL = `
CREATE TABLE IF NOT EXISTS "mesa_vitrina" (
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "juego" text NOT NULL,
  "tengo" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "uso" text NOT NULL DEFAULT 'clasica',
  "busco" text NOT NULL DEFAULT '',
  "dia" text,
  "hoy" integer NOT NULL DEFAULT 0,
  "nueva" jsonb,
  "huellas" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "updated_at" timestamp NOT NULL DEFAULT now(),
  PRIMARY KEY ("user_id", "juego")
);`;

type Pieza = { coleccion: string; pieza: string };
type Fila = { tengo: Record<string, string[]>; uso: string; busco: string; dia: string | null; hoy: number; nueva: Pieza | null; huellas: string[] };
const VACIA: Fila = { tengo: {}, uso: CLASICA, busco: "", dia: null, hoy: 0, nueva: null, huellas: [] };

/** Repite la partida con las reglas del juego. Devuelve si la ganó la persona (el asiento 0), o por qué no vale. */
export function ganoDeVerdad(juego: string, p: PartidaJugada): boolean {
  const g = MESAS[juego];
  const n = Math.max(g.min, Math.min(g.max, p.sillas));
  const asientos: AsientoMesa[] = Array.from({ length: n }, (_, k) => ({ n: k, nombre: k ? nombreDeBot(k) : "Tú", bot: k ? p.nivel : null }));
  let e = g.estadoInicial(asientos, azarDeJugada(p.semilla, 0), opcionesElegidas(g, p.opciones), 0);
  let mias = 0;
  for (const [i, [a, j]] of p.jugadas.entries()) {
    if (g.terminado(e) || !jugadaValida(g, e, a, j)) return false;
    e = g.aplicar(e, a, j, azarDeJugada(p.semilla, i + 1), 0);
    if (a === 0) mias++;
  }
  return mias >= JUGADAS_MINIMAS && !!g.terminado(e)?.ganadores.includes(0);
}
function leePartida(x: any): PartidaJugada | null {
  if (!x || !esNivelBot(x.nivel) || !Number.isInteger(x.semilla) || !Array.isArray(x.jugadas) || x.jugadas.length > 900 || !Number.isInteger(x.sillas)) return null;
  if (!x.jugadas.every((j: unknown) => Array.isArray(j) && j.length === 2 && Number.isInteger(j[0]) && j[1] !== null && JSON.stringify(j[1]).length < 120)) return null;
  return { nivel: x.nivel, semilla: x.semilla >>> 0, sillas: x.sillas, opciones: typeof x.opciones === "object" && x.opciones ? x.opciones : {}, jugadas: x.jugadas };
}

/** Cambia la fila de una persona sin que dos partidas a la vez se pisen. */
async function cambia<T>(u: number, juego: string, fn: (f: Fila) => T): Promise<T> {
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    await c.query(`INSERT INTO mesa_vitrina (user_id, juego) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [u, juego]);
    const { rows } = await c.query(`SELECT tengo, uso, busco, dia, hoy, nueva, huellas FROM mesa_vitrina WHERE user_id = $1 AND juego = $2 FOR UPDATE`, [u, juego]);
    const f: Fila = { ...VACIA, ...rows[0] };
    const r = fn(f);
    await c.query(`UPDATE mesa_vitrina SET tengo = $3, uso = $4, busco = $5, dia = $6, hoy = $7, nueva = $8, huellas = $9, updated_at = now() WHERE user_id = $1 AND juego = $2`, [u, juego, JSON.stringify(f.tengo), f.uso, f.busco, f.dia, f.hoy, JSON.stringify(f.nueva), JSON.stringify(f.huellas)]);
    await c.query("COMMIT");
    return r;
  } catch (err) {
    await c.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    c.release();
  }
}
/** Da la pieza que toca (si no llegó al tope de hoy) y, si es la primera de su colección, la deja puesta. */
function da(f: Fila, juego: string, nivel: NivelBot | null) {
  const hoy = diaClave();
  if (f.dia !== hoy) Object.assign(f, { dia: hoy, hoy: 0 });
  if (f.hoy >= PIEZAS_POR_DIA) return { pieza: null, tope: true };
  const p = piezaQueToca(juego, f.tengo, f.busco, nivel);
  if (!p) return { pieza: null };
  f.tengo = { ...f.tengo, [p.coleccion]: [...(f.tengo[p.coleccion] ?? []), p.pieza] };
  f.hoy++;
  f.busco = p.coleccion;
  if (f.uso === CLASICA || f.tengo[p.coleccion].length === 1) f.uso = p.coleccion;
  return { pieza: p };
}
/** Ganó en línea, contra personas (lo llama la sala al anotar los premios): la pieza espera a que su pantalla la muestre. */
export async function ganarEnLinea(u: number, juego: string) {
  if (VITRINAS[juego]) await cambia(u, juego, (f) => void (f.nueva = da(f, juego, null).pieza ?? null));
}

export function registerMesaVitrinaRoutes(app: Express) {
  const limite = rateLimit({ windowMs: 60_000, max: 40, keyGenerator: (req: Request) => `vitrina:${req.user?.id ?? "nadie"}`, message: { message: "Espera un momento." }, standardHeaders: true, legacyHeaders: false }) as unknown as RequestHandler;
  const con = (fn: (u: number, juego: string, req: Request, res: Response) => Promise<unknown>): RequestHandler => (req, res) => {
    if (!req.isAuthenticated()) return void res.sendStatus(401);
    const juego = String(req.params.juego ?? "");
    if (juego && !VITRINAS[juego]) return void res.sendStatus(404);
    fn(req.user!.id, juego, req, res).catch((err) => {
      console.error("[vitrina]", err);
      if (!res.headersSent) res.sendStatus(500);
    });
  };
  app.get("/api/mesa/vitrina", con(async (u, _j, _req, res) => {
    const { rows } = await pool.query(`SELECT juego, tengo, uso, busco FROM mesa_vitrina WHERE user_id = $1`, [u]);
    const v: MiVitrina = Object.fromEntries(rows.map((r) => [r.juego, { tengo: r.tengo, uso: r.uso, busco: r.busco }]));
    res.setHeader("Cache-Control", "no-store");
    res.json(v);
  }));

  app.put("/api/mesa/vitrina/:juego", limite, con(async (u, juego, req, res) => {
    const { uso, busco } = req.body ?? {};
    const es = (x: unknown) => VITRINAS[juego].colecciones.some((c) => c.id === x);
    const r = await cambia(u, juego, (f) => {
      if (uso === CLASICA || (es(uso) && f.tengo[uso]?.length)) f.uso = uso;
      if (es(busco)) f.busco = busco;
      return { tengo: f.tengo, uso: f.uso, busco: f.busco };
    });
    res.json(r);
  }));

  // contra la computadora: la partida entera, para repetirla
  app.post("/api/mesa/vitrina/:juego/partida", limite, con(async (u, juego, req, res) => {
    const p = leePartida(req.body);
    if (!p || !ganoDeVerdad(juego, p)) return res.status(400).json({ message: "Esa partida no se pudo comprobar." });
    const huella = `${p.semilla}:${p.jugadas.length}:${JSON.stringify(p.jugadas.slice(-6))}`.slice(0, 160);
    const r = await cambia(u, juego, (f) => {
      if (f.huellas.includes(huella)) return { pieza: null, tengo: f.tengo, uso: f.uso, busco: f.busco };
      f.huellas = [huella, ...f.huellas].slice(0, 40);
      const x = da(f, juego, p.nivel);
      return { ...x, tengo: f.tengo, uso: f.uso, busco: f.busco };
    });
    res.json(r);
  }));

  // en línea: la pieza que dejó la sala, una sola vez
  app.post("/api/mesa/vitrina/:juego/en-linea", limite, con(async (u, juego, _req, res) => {
    const r = await cambia(u, juego, (f) => {
      const pieza = f.nueva;
      f.nueva = null;
      return { pieza, tengo: f.tengo, uso: f.uso, busco: f.busco };
    });
    res.json(r);
  }));
}
