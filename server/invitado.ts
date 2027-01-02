/**
 * El programa entre varios, en el servidor (shared/invitado.ts).
 * - POST /api/radio/cabina/invitacion   el enlace de quien transmite: se hace solo y sirve siete días. Solo para la Administración.
 * - GET  /api/radio/invitado/:codigo    lo que ve quien abre el enlace, sin cuenta.
 * - /api/radio/juntos (WebSocket)       junta a la Cabina con sus invitados: quién llegó, a quién deja pasar y los recados con que sus
 *                                       aparatos se encuentran. Nadie entra al programa si la Cabina no lo deja pasar.
 * Si las dos redes no se dejan hablar directo, el sonido pasa por aquí en trozos. De lo que se habla no se guarda nada.
 */
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { IncomingMessage, Server } from "node:http";
import type { Duplex } from "node:stream";
import type { Express, Request } from "express";
import { rateLimit } from "express-rate-limit";
import { WebSocketServer, type WebSocket } from "ws";
import {
  DENTRO_MAX, DIAS_DE_INVITACION, ESPERAN_MAX, RECADO_MAX, RUTA_JUNTOS, codigoDe, empacaTrozo, hazCodigo, leeRecado, leeTrozo, nombreDe,
  type ALaCabina, type AlInvitado, type DeLaCabina, type DelInvitado, type Llegado,
} from "@shared/invitado";
import { SITE_ORIGIN } from "@shared/site";
import { esDeLaCabina } from "./cabina-en-vivo";
import { origenPermitido } from "./cabina-mensajes";
import { mismoOrigen, rechazar } from "./ciudad-red";
import { pool } from "./db";
import { claveDeRed } from "./frenos-de-red";
import { enMs } from "./visitas";
import { datosDeLaRadio } from "./voz";

/** `servidor`: desde cuándo corre el servidor que atiende a los que usan este enlace. Al publicar hay dos un rato, y manda el nuevo. */
export const INVITADO_SQL = `
CREATE TABLE IF NOT EXISTS "radio_invitaciones" (
  "codigo" text PRIMARY KEY,
  "user_id" integer NOT NULL,
  "quien" text NOT NULL DEFAULT '',
  "creada_at" timestamp NOT NULL DEFAULT now(),
  "vence_at" timestamp NOT NULL,
  "cerrada_at" timestamp,
  "servidor" bigint NOT NULL DEFAULT 0,
  "servidor_at" timestamp
);
CREATE INDEX IF NOT EXISTS "radio_invitaciones_de" ON "radio_invitaciones" ("user_id", "vence_at");
`;

const SECRETO = process.env.SESSION_SECRET || (process.env.NODE_ENV === "production" ? randomBytes(32).toString("hex") : "dev_secret");
/** La llave con la que la Cabina demuestra que el enlace es suyo. Sale del código: no hace falta guardarla. */
const llaveDe = (codigo: string) => createHmac("sha256", SECRETO).update(`radio-juntos:${codigo}`).digest("base64url");
export function llaveBuena(codigo: string, llave: string): boolean {
  const buena = Buffer.from(llaveDe(codigo)), dada = Buffer.from(llave);
  return buena.length === dada.length && timingSafeEqual(buena, dada);
}
/** El número de un aparato en este enlace: no dice su clave, y es el mismo si se va y vuelve. */
const idDe = (codigo: string, clave: string) => createHash("sha256").update(`${codigo}:${clave}`).digest("hex").slice(0, 16);

// ---------------------------------------------------------------- quién está con quién
/** Por dónde se le habla a alguien. `cierra(1012)`: «vuelve a entrar, que ahora atiende otro servidor». */
export type Canal = { manda: (m: AlInvitado | ALaCabina) => void; suena: (b: Uint8Array) => void; cierra: (codigo: number) => void };
type Invitado = Llegado & { canal: Canal };
type Sala = { codigo: string; quien: string; cabina: { canal: Canal; equipo: string; ocupada: boolean } | null; gente: Map<string, Invitado>; dentro: Map<string, number>; fuera: Set<string>; desde: number };
/** Al que ya pasó y se le fue la señal se le guarda el lugar este rato: en «dentro», 0 si está conectado, o desde cuándo no. */
const VUELVE_EN = 600_000;
type Puesto = { llega: (m: DelInvitado | DeLaCabina) => void; suena: (b: Uint8Array) => void; sale: () => void };

/** Cuánto puede mandar alguien: `golpe` de una vez y después `porSegundo`. */
function cubeta(golpe: number, porSegundo: number, ahora: () => number) {
  let n = golpe, at = ahora();
  return () => {
    n = Math.min(golpe, n + ((ahora() - at) * porSegundo) / 1000);
    at = ahora();
    return n >= 1 && (n--, true);
  };
}

export function hazJuntos(datos: { queda: () => boolean; gasta: (bytes: number) => void }, ahora: () => number = Date.now) {
  const salas = new Map<string, Sala>();
  const salaDe = (codigo: string, quien: string): Sala => {
    let s = salas.get(codigo);
    if (!s) salas.set(codigo, (s = { codigo, quien, cabina: null, gente: new Map(), dentro: new Map(), fuera: new Set(), desde: 0 }));
    s.quien = quien;
    return s;
  };
  const avisa = (s: Sala) => s.cabina?.canal.manda({ t: "gente", gente: [...s.gente.values()].map(({ canal: _, ...g }) => g) });
  const pasa = (s: Sala, id: string, si: boolean) => {
    const g = s.gente.get(id);
    if (si) s.dentro.set(id, g ? 0 : ahora());
    else s.dentro.delete(id);
    if (!g || g.dentro === si) return;
    g.dentro = si;
    g.canal.manda({ t: "dentro", si });
  };
  // (cuentan los que están, no los que cerraron la página sin despedirse)
  const cabe = (s: Sala, id: string) => [...s.gente.values()].filter((g) => g.dentro && g.id !== id).length < DENTRO_MAX;
  const vuelve = (s: Sala, id: string) => {
    const sin = s.dentro.get(id);
    return sin !== undefined && (!sin || ahora() - sin < VUELVE_EN) && cabe(s, id);
  };
  /** Se acabaron los datos del mes: lo saben los dos lados, y les queda el camino directo. */
  const sinDatos = (s: Sala) => {
    for (const c of [s.cabina?.canal, ...[...s.gente.values()].map((g) => g.canal)]) c?.manda({ t: "pagina", si: false });
  };
  function lleva(s: Sala, a: Canal | undefined, b: Uint8Array) {
    if (!a) return;
    if (!datos.queda()) return sinDatos(s);
    datos.gasta(b.length);
    a.suena(b);
  }

  return {
    salas,
    /** La Cabina abre su puerta. Si ya hay otra atendiendo (en su computadora, digamos), ésta espera, salvo que aquélla esté libre o pida quedarse con todo. */
    cabina(codigo: string, quien: string, m: Extract<DeLaCabina, { t: "hola" }>, canal: Canal): Puesto | null {
      const s = salaDe(codigo, quien), otra = s.cabina;
      if (otra && otra.equipo !== m.equipo) {
        if (otra.ocupada && !m.toma) return canal.manda({ t: "no", porque: "hay-otra" }), null;
        otra.canal.manda({ t: "no", porque: "otra" });
      }
      if (otra) otra.canal.cierra(4000);
      const yo = (s.cabina = { canal, equipo: m.equipo, ocupada: m.dentro.length > 0 });
      canal.manda({ t: "hola", pagina: datos.queda() });
      // (al volver, dice a quiénes ya había dejado pasar: este servidor puede ser otro)
      for (const id of m.dentro) pasa(s, id, true);
      for (const g of s.gente.values()) g.canal.manda({ t: "cabina", si: true });
      avisa(s);
      const puede = cubeta(80, 30, ahora), sigue = cubeta(DENTRO_MAX * 90, DENTRO_MAX * 32, ahora);
      return {
        llega(x) {
          if (s.cabina !== yo || !puede()) return;
          if (x.t === "r" && "a" in x) s.gente.get(x.a)?.canal.manda({ t: "r", r: x.r });
          else if (x.t === "ocupada") yo.ocupada = x.si;
          else if (x.t === "deja") {
            if (!cabe(s, x.id)) return;
            s.fuera.delete(x.id);
            pasa(s, x.id, true);
            avisa(s);
          } else if (x.t === "saca") {
            const g = s.gente.get(x.id);
            s.dentro.delete(x.id);
            s.fuera.add(x.id);
            s.gente.delete(x.id);
            g?.canal.manda({ t: "no", porque: "fuera" });
            g?.canal.cierra(4003);
            avisa(s);
          }
        },
        suena(b) {
          const t = s.cabina === yo && sigue() ? leeTrozo(b) : null, g = t && [...s.gente.values()].find((x) => x.n === t.n);
          if (g && g.dentro && g.r) lleva(s, g.canal, b);
        },
        sale() {
          if (s.cabina !== yo) return;
          s.cabina = null;
          s.desde = ahora();
          for (const g of s.gente.values()) g.canal.manda({ t: "cabina", si: false });
        },
      };
    },
    /** Llega alguien con el enlace. Queda esperando hasta que la Cabina lo deje pasar; si ya estaba dentro y se le fue la señal, vuelve dentro. */
    invitado(codigo: string, quien: string, m: Extract<DelInvitado, { t: "hola" }>, canal: Canal): Puesto | null {
      const s = salaDe(codigo, quien), id = idDe(codigo, m.clave), antes = s.gente.get(id), pasado = vuelve(s, id);
      if (s.fuera.has(id)) return canal.manda({ t: "no", porque: "fuera" }), null;
      if (!antes && !pasado && [...s.gente.values()].filter((g) => !g.dentro).length >= ESPERAN_MAX) return canal.manda({ t: "no", porque: "llena" }), null;
      if (antes) {
        antes.canal.manda({ t: "no", porque: "otra" });
        antes.canal.cierra(4000);
      }
      const ocupados = new Set([...s.gente.values()].map((g) => g.n));
      let n = antes?.n ?? 1;
      while (!antes && ocupados.has(n)) n++;
      const yo: Invitado = { id, n, nombre: m.nombre, aparato: m.aparato, r: m.r, dentro: pasado, desde: antes?.desde ?? ahora(), canal };
      s.gente.set(id, yo);
      if (pasado) s.dentro.set(id, 0);
      else s.dentro.delete(id);
      canal.manda({ t: "hola", id, cabina: !!s.cabina, dentro: yo.dentro, pagina: datos.queda(), quien: s.quien });
      avisa(s);
      const puede = cubeta(80, 20, ahora), sigue = cubeta(90, 32, ahora);
      const sale = (deVerdad: boolean) => {
        if (s.gente.get(id) !== yo) return;
        s.gente.delete(id);
        s.desde = ahora();
        if (deVerdad) {
          s.dentro.delete(id);
          s.cabina?.canal.manda({ t: "salio", id });
        } else if (yo.dentro) s.dentro.set(id, ahora());
        avisa(s);
      };
      return {
        llega(x) {
          if (s.gente.get(id) !== yo || !puede()) return;
          if (x.t === "r" && !("a" in x)) s.cabina?.canal.manda({ t: "r", de: id, r: x.r });
          else if (x.t === "adios") sale(true);
        },
        suena(b) {
          const t = s.gente.get(id) === yo && yo.dentro && sigue() ? leeTrozo(b) : null;
          if (t) lleva(s, s.cabina?.canal, empacaTrozo({ ...t, n: yo.n }));
        },
        sale: () => sale(false),
      };
    },
    /** El enlace ya no sirve (se cambió por otro): quien esperaba se entera. */
    cierra(codigo: string) {
      const s = salas.get(codigo);
      if (!s) return;
      for (const g of s.gente.values()) (g.canal.manda({ t: "no", porque: "no-existe" }), g.canal.cierra(4004));
      s.cabina?.canal.cierra(4004);
      salas.delete(codigo);
    },
    /** Otro servidor atiende ahora este enlace: todos vuelven a entrar y se encuentran allá. Lo que hablan directo no se corta. */
    muda(codigo: string) {
      const s = salas.get(codigo);
      if (!s) return;
      salas.delete(codigo);
      for (const c of [s.cabina?.canal, ...[...s.gente.values()].map((g) => g.canal)]) c?.cierra(1012);
    },
    /** Las salas donde ya no queda nadie se olvidan a los diez minutos (a quién se dejó pasar, mientras tanto, se recuerda). */
    limpia() {
      for (const [c, s] of salas) if (!s.cabina && !s.gente.size && ahora() - s.desde > VUELVE_EN) salas.delete(c);
    },
  };
}

// ---------------------------------------------------------------- el enlace
type Fila = { codigo: string; quien: string; vence: number };
async function invitacionViva(codigo: string): Promise<Fila | null> {
  const { rows } = await pool.query(`SELECT codigo, quien, ${enMs("vence_at")} AS vence FROM radio_invitaciones WHERE codigo = $1 AND cerrada_at IS NULL AND vence_at > now()`, [codigo]);
  return rows[0] ?? null;
}

const juntos = hazJuntos(datosDeLaRadio);

/** Lo que abre quien recibió el enlace. Va antes de la sesión: no la necesita. */
export function registrarInvitado(app: Express) {
  const freno = rateLimit({ windowMs: 60_000, max: 60, keyGenerator: claveDeRed, message: { message: "Espera un momento y prueba otra vez." }, standardHeaders: true, legacyHeaders: false });
  app.get("/api/radio/invitado/:codigo", freno, async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    try {
      const codigo = codigoDe(req.params.codigo), x = codigo && (await invitacionViva(codigo));
      if (!x) return void res.status(404).json({ message: "Este enlace ya no sirve. Pídele otro a quien te invitó." });
      res.json({ codigo: x.codigo, quien: x.quien });
    } catch (err) {
      console.error("[juntos] el enlace:", err);
      res.status(500).json({ message: "No se pudo abrir. Prueba otra vez en un momento." });
    }
  });
}

/** El enlace de quien transmite: siempre el mismo hasta que venza o lo cambie. Con `ver`, solo dice si ya tiene uno; `quien`, el nombre que lee quien lo abre. */
export function registrarInvitacion(app: Express) {
  app.post("/api/radio/cabina/invitacion", async (req: Request, res) => {
    if (!esDeLaCabina(req)) return void res.status(req.isAuthenticated() ? 403 : 401).json({ message: "Entra con la cuenta de la Administración." });
    const yo = req.user!, cuerpo = (req.body ?? {}) as { ver?: unknown; cambiar?: unknown; quien?: unknown }, suyo = nombreDe(cuerpo.quien);
    try {
      const { rows } = await pool.query(`SELECT codigo, quien, ${enMs("vence_at")} AS vence FROM radio_invitaciones WHERE user_id = $1 AND cerrada_at IS NULL AND vence_at > now() ORDER BY creada_at DESC LIMIT 1`, [yo.id]);
      let x: Fila | null = rows[0] ?? null;
      if (cuerpo.ver !== true && (cuerpo.cambiar === true || !x || x.vence - Date.now() < 24 * 3600_000)) {
        if (x && cuerpo.cambiar === true) {
          await pool.query(`UPDATE radio_invitaciones SET cerrada_at = now() WHERE user_id = $1 AND cerrada_at IS NULL`, [yo.id]);
          juntos.cierra(x.codigo);
        }
        const quien = suyo ?? (yo.displayName || "").trim().slice(0, 60);
        x = (await pool.query(
          `INSERT INTO radio_invitaciones (codigo, user_id, quien, vence_at) VALUES ($1, $2, $3, now() + interval '${DIAS_DE_INVITACION} days') RETURNING codigo, quien, ${enMs("vence_at")} AS vence`,
          [hazCodigo(randomBytes(16)), yo.id, quien],
        )).rows[0] as Fila;
        void pool.query(`DELETE FROM radio_invitaciones WHERE vence_at < now() - interval '30 days'`).catch(() => undefined);
      } else if (x && suyo && suyo !== x.quien) await pool.query(`UPDATE radio_invitaciones SET quien = $2 WHERE codigo = $1`, [x.codigo, suyo]);
      res.json(x ? { codigo: x.codigo, llave: llaveDe(x.codigo), enlace: `${SITE_ORIGIN}/invitado/${x.codigo}`, vence: x.vence } : null);
    } catch (err) {
      console.error("[juntos] la invitación:", err);
      res.status(500).json({ message: "No se pudo hacer el enlace. Prueba otra vez en un momento." });
    }
  });
}

// ---------------------------------------------------------------- la conexión
const CONEXIONES_MAX = 120, POR_RED = 14;
/** Desde cuándo corre este servidor. */
const NACI = Date.now();

/** Este servidor se queda con el enlace, si no lo atiende ya uno más nuevo. */
async function loAtiendoYo(codigo: string): Promise<boolean> {
  const { rowCount } = await pool.query(
    `UPDATE radio_invitaciones SET servidor = $2, servidor_at = now() WHERE codigo = $1 AND (servidor <= $2 OR servidor_at IS NULL OR servidor_at < now() - interval '30 seconds')`,
    [codigo, NACI],
  );
  return !!rowCount;
}

export function registrarJuntos(server: Server) {
  const wss = new WebSocketServer({ noServer: true, maxPayload: RECADO_MAX, perMessageDeflate: false });
  const vivos = new Map<WebSocket, { red: string; vivo: boolean }>();
  let reloj: ReturnType<typeof setInterval> | null = null, vuelta = 0;
  const late = () => {
    vuelta++;
    if (vuelta % 5 === 0)
      for (const [ws, c] of vivos) {
        if (!c.vivo) ws.terminate();
        c.vivo = false;
        ws.ping();
      }
    juntos.limpia();
    for (const s of juntos.salas.values())
      if (s.cabina || s.gente.size)
        if (s.gente.size || vuelta % 4 === 0) void loAtiendoYo(s.codigo).then((si) => void (si || juntos.muda(s.codigo)), (err) => console.error("[juntos] quién atiende:", err));
    if (!vivos.size && reloj) {
      clearInterval(reloj);
      reloj = null;
    }
  };

  server.on("upgrade", (req: IncomingMessage, socket: Duplex, head: Buffer) => {
    if ((req.url || "").split("?")[0] !== RUTA_JUNTOS) return;
    if (!mismoOrigen(req) && !origenPermitido(req.headers.origin, process.env.NODE_ENV === "production")) return rechazar(socket, 403, "Forbidden");
    const red = claveDeRed(req as unknown as Request);
    if (vivos.size >= CONEXIONES_MAX || (red && [...vivos.values()].filter((c) => c.red === red).length >= POR_RED)) return rechazar(socket, 503, "Service Unavailable");
    wss.handleUpgrade(req, socket, head, (ws) => conecta(ws, red, mismoOrigen(req)));
  });

  function conecta(ws: WebSocket, red: string, deLaWeb: boolean) {
    const c = { red, vivo: true };
    vivos.set(ws, c);
    reloj ??= setInterval(late, 5000);
    reloj.unref?.();
    const canal: Canal = {
      manda: (m) => void (ws.readyState === ws.OPEN && ws.send(JSON.stringify(m))),
      // (si su red se traba, el sonido viejo no se junta: vale más lo de ahora)
      suena: (b) => void (ws.readyState === ws.OPEN && ws.bufferedAmount < 12_000 && ws.send(b)),
      cierra: (codigo) => {
        ws.close(codigo);
        setTimeout(() => ws.terminate(), 3000).unref?.();
      },
    };
    let puesto: Puesto | null = null, pidio = false;
    const demora = setTimeout(() => void (puesto || ws.close(4001)), 12_000);
    demora.unref?.();
    async function presenta(m: DelInvitado | DeLaCabina) {
      if (m.t !== "hola" || pidio) return;
      pidio = true;
      try {
        const x = await invitacionViva(m.codigo);
        const no = !x ? "no-existe" : m.soy === "cabina" && !llaveBuena(m.codigo, m.llave) ? "llave" : null;
        if (!x || no) {
          canal.manda({ t: "no", porque: no ?? "no-existe" });
          return canal.cierra(4004);
        }
        if (!(await loAtiendoYo(m.codigo))) return canal.cierra(1012);
        if (ws.readyState !== ws.OPEN) return;
        puesto = m.soy === "cabina" ? juntos.cabina(m.codigo, x.quien, m, canal) : juntos.invitado(m.codigo, x.quien, m, canal);
        if (!puesto) canal.cierra(4009);
      } catch (err) {
        console.error("[juntos] entrar:", err);
        canal.cierra(1011);
      }
    }
    ws.on("message", (d, binario) => {
      c.vivo = true;
      if (binario) return void puesto?.suena(new Uint8Array(d as Buffer));
      const s = String(d);
      // (su latido: así el aparato sabe que la conexión sigue viva)
      if (s === ".") return void (ws.readyState === ws.OPEN && ws.send("."));
      const m = leeRecado(s);
      if (!m || (m.t === "hola" && m.soy === "invitado" && !deLaWeb)) return;
      if (puesto) puesto.llega(m);
      else void presenta(m);
    });
    ws.on("pong", () => void (c.vivo = true));
    ws.on("close", () => {
      clearTimeout(demora);
      vivos.delete(ws);
      puesto?.sale();
    });
    ws.on("error", () => ws.terminate());
  }
}
