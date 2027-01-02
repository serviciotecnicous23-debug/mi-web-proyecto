/**
 * Jerusalén en línea, etapa 2: la presencia de la ciudad por WebSocket (decisión de Luis,
 * 2026-11-09). Cada teléfono manda su posición cuando se mueve y el servidor reparte, cuatro
 * veces por segundo, las de los vecinos que cada uno ve: los del mismo canal (su barrio, o la
 * plaza y las calles), sin los bloqueados, los 20 más cercanos. Todo vive en memoria: la
 * presencia nunca toca la base. Las frases son fijas (sin chat libre).
 *
 * Solo entra quien tiene sesión, la cuenta aprobada, su sacerdote y su casa (la da
 * POST /api/jerusalen/ciudad/entrar). Una conexión por personaje: abrir otra cierra la anterior.
 */
import type { IncomingMessage, Server } from "http";
import type { Duplex } from "stream";
import type { Express, Request, RequestHandler, Response } from "express";
import { WebSocketServer, type WebSocket, type RawData } from "ws";
import { pool } from "./db";
import { esAdmin, escalonPorMerito, nombreDe, personajeDe, temporadaDe } from "./jerusalen";
import { casasDelBarrio } from "./ciudad";
import { JERUSALEN_JUEGO, type EscalonId } from "@shared/jerusalen";
import {
  ACTIVIDADES, ACTIVIDADES_CIUDAD, FRASE_CADA_MS, FRASES_POR_MINUTO, GESTO_CADA_MS, GESTOS_POR_MINUTO, gestoDe, LIMITES_CIUDAD, LIMITES_TEMPLO, OTRO_SERVIDOR, RED_RUTA, RED_TICK_MS, VECINOS_VISIBLES, canalDe, fraseRapida,
  type RedEntra, type VecinoInfo,
} from "@shared/ciudad";

type Con = {
  ws: WebSocket;
  info: VecinoInfo;
  canal: string;
  /** Lo que lleva en las manos en el templo (índice de ACTIVIDADES). */
  a: number;
  x: number;
  z: number;
  ry: number;
  m: number;
  /** Cuentas que bloqueó o que lo bloquearon: no se ven ni se oyen. */
  bloqueos: Set<number>;
  conocidos: Set<number>;
  ultimo: string;
  ultimoPos: number;
  frases: number[];
  gestos: number[];
  vivo: boolean;
  barrioHash: string;
  /** Ya mandó su primera posición (antes de eso está en el punto de llegada, que no es donde está de verdad). */
  posReal: boolean;
};

const conexiones = new Map<number, Con>();
import { marcarEnTemplo } from "./presencia-templo";
import { coloresDeRopa } from "./ropa";
import { nombreDeTitulo } from "@shared/album";
const MAX_CONEXIONES = 600;
let reloj: ReturnType<typeof setInterval> | null = null;
let latidos: ReturnType<typeof setInterval> | null = null;
let resumen: ReturnType<typeof setInterval> | null = null;

function mandar(c: Con, msg: RedEntra) {
  if (c.ws.readyState === 1) c.ws.send(JSON.stringify(msg));
}

export function rechazar(socket: Duplex, codigo: number, texto: string) {
  try {
    socket.write(`HTTP/1.1 ${codigo} ${texto}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`);
  } catch {
    /* el socket ya se cerró */
  }
  socket.destroy();
}

/** El origen de la página debe ser el mismo sitio (evita que otra página abra la ciudad con tu sesión). */
export function mismoOrigen(req: IncomingMessage): boolean {
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

type Jugador = { info: VecinoInfo; bloqueos: Set<number>; suspendido: boolean };

/** (`afuera`: quien solo juega desde /juegos/mesa puede no tener casa todavía: la ciudad se la da al entrar por primera vez.) */
async function cargarJugador(userId: number, afuera = false): Promise<Jugador | null> {
  const t = temporadaDe();
  const { rows } = await pool.query(
    `SELECT u.id AS user_id, u.is_active, u.pendiente_revision, u.display_name, u.username, c.id, c.name, c.path, c.ropa, c.city_banned_at, h.barrio, h.plot,
            COALESCE(sm.merit, 0)::int AS merito, o.office,
            EXISTS (SELECT 1 FROM game_rango_examenes rx WHERE rx.character_id = c.id AND rx.examen = COALESCE(c.path, 'sacerdocio') || '-2') AS turno_ok,
            (SELECT t.titulo FROM game_characters t WHERE t.id = h.character_id) AS titulo
       FROM users u
       JOIN game_characters c ON c.user_id = u.id AND c.game = $2
       LEFT JOIN game_houses h ON h.character_id = (SELECT MIN(c2.id) FROM game_characters c2 WHERE c2.user_id = u.id AND c2.game = $2)
       LEFT JOIN game_season_merit sm ON sm.character_id = c.id AND sm.season = $3
       LEFT JOIN game_offices o ON o.character_id = c.id AND o.season = $3 AND o.office IS NOT NULL AND o.lost_at IS NULL
      WHERE u.id = $1
      ORDER BY c.selected_at DESC NULLS LAST, c.slot LIMIT 1`,
    [userId, JERUSALEN_JUEGO, t.n],
  );
  const r = rows[0];
  if (!r || r.is_active !== true || r.pendiente_revision === true || (!afuera && r.plot == null)) return null;
  const { rows: b } = await pool.query(`SELECT blocker_id, blocked_id FROM user_blocks WHERE blocker_id = $1 OR blocked_id = $1`, [userId]);
  const bloqueos = new Set<number>(b.map((x) => (Number(x.blocker_id) === userId ? Number(x.blocked_id) : Number(x.blocker_id))));
  return {
    info: {
      id: Number(r.id),
      nombre: nombreDe(r),
      escalon: (r.office as EscalonId | null) || escalonPorMerito(Number(r.merito), r.turno_ok === true),
      barrio: Number(r.barrio),
      casa: Number(r.plot),
      u: Number(r.user_id),
      camino: r.path === "profecia" || r.path === "realeza" ? r.path : "sacerdocio",
      ropa: coloresDeRopa(r.ropa),
      // el título que eligió mostrar (shared/album.ts)
      ...(nombreDeTitulo(r.titulo) ? { titulo: nombreDeTitulo(r.titulo)! } : {}),
    },
    bloqueos,
    suspendido: !!r.city_banned_at,
  };
}

const num = (v: unknown, lo: number, hi: number, def: number) => (typeof v === "number" && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : def);
const r2 = (v: number) => Math.round(v * 100) / 100;

/**
 * Quien quiera saber cada posición real que llega (el patio de los juegos: la carrera y el muro, server/juegos-grupo.ts).
 * Se llama con la cuenta, el personaje, dónde está, su canal y la hora del servidor. Debe ser rápido: llega muy seguido.
 */
type AlMoverse = (cuenta: number, personajeId: number, x: number, z: number, canal: string, ahora: number) => void;
const alMoverse = new Set<AlMoverse>();
export function observarPosiciones(f: AlMoverse): () => void {
  alMoverse.add(f);
  return () => {
    alMoverse.delete(f);
  };
}
/** Quien quiera saber cuándo alguien bloquea o desbloquea (el patio de los juegos saca de la sala al bloqueado). */
type AlBloquear = (a: number, b: number, bloqueado: boolean) => void;
const alBloquearse = new Set<AlBloquear>();
export function observarBloqueos(f: AlBloquear): () => void {
  alBloquearse.add(f);
  return () => {
    alBloquearse.delete(f);
  };
}

function alRecibir(c: Con, data: RawData) {
  let msg: { t?: unknown; x?: unknown; z?: unknown; ry?: unknown; m?: unknown; id?: unknown; l?: unknown; a?: unknown };
  try {
    msg = JSON.parse(String(data));
  } catch {
    return;
  }
  const now = Date.now();
  if (msg.t === "pos") {
    // como mucho unas 7 por segundo; lo demás se ignora
    if (now - c.ultimoPos < 140) return;
    c.ultimoPos = now;
    c.posReal = true;
    // en el templo es otro canal: allí solo se ven los que sirven
    const templo = msg.l === "templo";
    const lim = templo ? LIMITES_TEMPLO : LIMITES_CIUDAD;
    c.x = r2(num(msg.x, lim.minX, lim.maxX, c.x));
    c.z = r2(num(msg.z, lim.minZ, lim.maxZ, c.z));
    c.ry = r2(num(msg.ry, -Math.PI * 4, Math.PI * 4, c.ry));
    c.m = num(msg.m, 0, 1, 0) > 0.5 ? 1 : 0;
    c.a = Math.round(num(msg.a, 0, (templo ? ACTIVIDADES : ACTIVIDADES_CIUDAD).length - 1, 0));
    c.canal = templo ? "templo" : canalDe(c.x, c.z, c.info.barrio);
    marcarEnTemplo(c.info.id, templo);
    for (const f of alMoverse) {
      try {
        f(c.info.u, c.info.id, c.x, c.z, c.canal, now);
      } catch (err) {
        console.error("[ciudad-red] al moverse:", err);
      }
    }
  } else if (msg.t === "frase") {
    const f = typeof msg.id === "string" ? fraseRapida(msg.id) : null;
    if (!f) return;
    c.frases = c.frases.filter((t) => now - t < 60_000);
    if (c.frases.length && now - c.frases[c.frases.length - 1] < FRASE_CADA_MS) return;
    if (c.frases.length >= FRASES_POR_MINUTO) return;
    c.frases.push(now);
    // la oyen los que lo ven (en su lista de los 20 más cercanos)
    for (const o of conexiones.values()) {
      if (o === c || o.canal !== c.canal || o.bloqueos.has(c.info.u) || c.bloqueos.has(o.info.u)) continue;
      if (!o.conocidos.has(c.info.id)) continue;
      mandar(o, { t: "frase", de: c.info.id, id: f.id });
    }
  } else if (msg.t === "gesto") {
    const g = typeof msg.id === "string" ? gestoDe(msg.id) : null;
    if (!g) return;
    c.gestos = c.gestos.filter((t) => now - t < 60_000);
    if (c.gestos.length && now - c.gestos[c.gestos.length - 1] < GESTO_CADA_MS) return;
    if (c.gestos.length >= GESTOS_POR_MINUTO) return;
    c.gestos.push(now);
    // lo ven los que lo ven (en su lista de los 20 más cercanos), como las frases
    for (const o of conexiones.values()) {
      if (o === c || o.canal !== c.canal || o.bloqueos.has(c.info.u) || c.bloqueos.has(o.info.u)) continue;
      if (!o.conocidos.has(c.info.id)) continue;
      mandar(o, { t: "gesto", de: c.info.id, id: g.id });
    }
  }
}

/** Reparte las posiciones: a cada uno, los 20 más cercanos de su canal que no estén bloqueados. */
function repartir() {
  const porCanal = new Map<string, Con[]>();
  for (const c of conexiones.values()) {
    const l = porCanal.get(c.canal);
    if (l) l.push(c);
    else porCanal.set(c.canal, [c]);
  }
  for (const lista of porCanal.values()) {
    for (const yo of lista) {
      const otros = lista
        .filter((o) => o !== yo && !yo.bloqueos.has(o.info.u) && !o.bloqueos.has(yo.info.u))
        .map((o) => ({ o, d: (o.x - yo.x) ** 2 + (o.z - yo.z) ** 2 }))
        .sort((a, b) => a.d - b.d)
        .slice(0, VECINOS_VISIBLES)
        .map((x) => x.o);
      for (const o of otros) {
        if (!yo.conocidos.has(o.info.id)) {
          yo.conocidos.add(o.info.id);
          mandar(yo, { t: "info", v: o.info });
        }
      }
      const l = otros.map((o) => [o.info.id, o.x, o.z, o.ry, o.m, o.a] as [number, number, number, number, number, number]);
      const firma = JSON.stringify(l);
      if (firma !== yo.ultimo) {
        yo.ultimo = firma;
        mandar(yo, { t: "v", l });
      }
    }
  }
}

/** Cada 30 s, a cada uno el resumen de su barrio si cambió (casas nuevas o que crecieron). */
async function mandarResumenes() {
  const barrios = new Set([...conexiones.values()].map((c) => c.info.barrio));
  for (const n of barrios) {
    try {
      const casas = await casasDelBarrio(n);
      const lista = casas.map(({ userId, ...c }) => c);
      const hash = JSON.stringify(lista.map((c) => [c.parcela, c.nivel, c.personajeId, c.nombre, c.escalon, c.adornos, c.letrero]));
      for (const c of conexiones.values()) {
        if (c.info.barrio !== n || c.barrioHash === hash) continue;
        const primera = !c.barrioHash;
        c.barrioHash = hash;
        if (!primera) mandar(c, { t: "barrio", n, casas: lista.map((x) => ({ ...x, esMia: x.personajeId === c.info.id })) });
      }
    } catch (err) {
      console.error("[ciudad-red] resumen:", err);
    }
  }
}

function arrancarRelojes() {
  if (!reloj) reloj = setInterval(repartir, RED_TICK_MS);
  if (!latidos)
    latidos = setInterval(() => {
      for (const c of conexiones.values()) {
        if (!c.vivo) {
          c.ws.terminate();
          continue;
        }
        c.vivo = false;
        try {
          c.ws.ping();
        } catch {
          /* se cierra solo */
        }
      }
    }, 25_000);
  if (!resumen) resumen = setInterval(() => void mandarResumenes(), 30_000);
}

function pararRelojesSiNoHayNadie() {
  if (conexiones.size) return;
  for (const t of [reloj, latidos, resumen]) if (t) clearInterval(t);
  reloj = latidos = resumen = null;
}

/** Bloquear o desbloquear (lo llaman las rutas): se aplica ya a quienes estén conectados. */
export function aplicarBloqueo(a: number, b: number, bloqueado: boolean) {
  for (const c of conexiones.values()) {
    const otro = c.info.u === a ? b : c.info.u === b ? a : null;
    if (otro === null) continue;
    if (bloqueado) c.bloqueos.add(otro);
    else c.bloqueos.delete(otro);
    c.ultimo = "";
  }
  for (const f of alBloquearse) {
    try {
      f(a, b, bloqueado);
    } catch (err) {
      console.error("[ciudad-red] al bloquear:", err);
    }
  }
}

/** Se cerraron las sesiones de una cuenta: su personaje sale de la ciudad, y ella de los juegos de afuera. */
export function sacarCuentaDeLaCiudad(cuenta: number) {
  for (const { personajeId } of enLineaDe([cuenta]).values()) sacarDeLaCiudad(personajeId, "Tu sesión se cerró. Entra otra vez para seguir jugando.");
}

/** La administración saca a un personaje de la ciudad: se cierra su conexión. */
export function sacarDeLaCiudad(personajeId: number, motivo: string) {
  for (const a of afuera.values()) if (a.pj === personajeId) for (const ws of a.ws) ws.close(4003, "fuera");
  const c = conexiones.get(personajeId);
  if (!c) return;
  // deja de verse ya, sin esperar a que su teléfono conteste el cierre
  conexiones.delete(personajeId);
  marcarEnTemplo(personajeId, false);
  mandar(c, { t: "fuera", motivo });
  c.ws.close(4003, "fuera");
  setTimeout(() => c.ws.terminate(), 3000).unref?.();
  pararRelojesSiNoHayNadie();
}

/** Cuántos están en la ciudad ahora. */
/** Cambió su ficha (la ropa, por ejemplo): los que lo ven la reciben otra vez. */
export function refrescarFicha(personajeId: number, cambio: Partial<VecinoInfo>) {
  for (const c of conexiones.values()) {
    if (c.info.id === personajeId) Object.assign(c.info, cambio);
    c.conocidos.delete(personajeId);
  }
}

export function enLaCiudad(): number {
  return conexiones.size;
}

/**
 * Manda algo a todos los vecinos conectados de un barrio (la charla del barrio). `armar` decide qué
 * recibe cada uno (null = nada: por ejemplo, si bloqueó a quien escribió).
 */
export function difundirAlBarrio(barrio: number, armar: (c: { info: VecinoInfo; bloqueos: Set<number> }) => RedEntra | null): number {
  let n = 0;
  for (const c of conexiones.values()) {
    if (c.info.barrio !== barrio) continue;
    const msg = armar(c);
    if (!msg) continue;
    mandar(c, msg);
    n++;
  }
  return n;
}

/** Manda algo a todos los conectados de la ciudad (el arca de Joás llena). `armar` decide qué recibe cada uno. */
export function difundirATodos(armar: (c: { info: VecinoInfo; bloqueos: Set<number> }) => RedEntra | null): number {
  let n = 0;
  for (const c of conexiones.values()) {
    if (c.ws.readyState !== 1) continue;
    const msg = armar(c);
    if (!msg) continue;
    mandar(c, msg);
    n++;
  }
  return n;
}

/** Dónde está ahora cada persona conectada (por cuenta): su canal, lo que está haciendo y su ficha. */
export function presenciaDe(cuentas: number[]): Map<number, { personajeId: number; canal: string; a: number; info: VecinoInfo }> {
  const quiero = new Set(cuentas);
  const out = new Map<number, { personajeId: number; canal: string; a: number; info: VecinoInfo }>();
  for (const c of conexiones.values()) if (quiero.has(c.info.u)) out.set(c.info.u, { personajeId: c.info.id, canal: c.canal, a: c.a, info: c.info });
  return out;
}

/**
 * Dónde está ahora cada vecino conectado, por barrio (el de su casa): para la misión del barrio de hoy
 * (server/barrio-juntos.ts). Solo los que están en la ciudad (no en el templo).
 */
export function posicionesPorBarrio(): Map<number, { u: number; personajeId: number; x: number; z: number; canal: string }[]> {
  const out = new Map<number, { u: number; personajeId: number; x: number; z: number; canal: string }[]>();
  for (const c of conexiones.values()) {
    if (c.canal === "templo" || c.ws.readyState !== 1 || !c.posReal) continue;
    const l = out.get(c.info.barrio);
    const g = { u: c.info.u, personajeId: c.info.id, x: c.x, z: c.z, canal: c.canal };
    if (l) l.push(g);
    else out.set(c.info.barrio, [g]);
  }
  return out;
}

/** Dónde está ahora un personaje conectado (para ir con él o invitarlo; server/acompanar.ts). */
export function ubicacionDe(personajeId: number): { u: number; x: number; z: number; canal: string; a: number; nombre: string } | null {
  const c = conexiones.get(personajeId);
  if (!c || c.ws.readyState !== 1 || !c.posReal) return null;
  return { u: c.info.u, x: c.x, z: c.z, canal: c.canal, a: c.a, nombre: c.info.nombre };
}

// ---------------------------------------------------------------- los juegos de mesa, desde afuera (/juegos/mesa)
/**
 * Quien juega desde afuera (los juegos de mesa y «¿Quién es sabio?») no camina por la ciudad: se conecta con
 * `RED_RUTA?mesa=1`, solo recibe lo de su sala, sus duelos y sus llamadas, y nadie lo ve en la calle. Por cuenta, hasta 3 pantallas. (pj: su personaje, para poder sacarlo.)
 */
const afuera = new Map<number, { pj: number; info: VecinoInfo; ws: Set<WebSocket> }>();
const MAX_AFUERA = 3;

/** ¿Tiene abiertos los juegos de mesa desde afuera? (para crear una sala o unirse sin entrar a la ciudad) */
export const juegaAfuera = (cuenta: number) => [...(afuera.get(cuenta)?.ws ?? [])].some((ws) => ws.readyState === 1);

/**
 * Quiénes de estas cuentas están conectados ahora, en la ciudad o en el templo y, si no, en los juegos de afuera (canal
 * `afuera`): para llamar, retar e invitar, que a los de afuera también les llega.
 */
export function enLineaDe(cuentas: number[]): ReturnType<typeof presenciaDe> {
  const out = presenciaDe(cuentas);
  for (const u of cuentas) {
    const x = afuera.get(u);
    if (x && !out.has(u) && juegaAfuera(u)) out.set(u, { personajeId: x.info.id, canal: AFUERA, a: 0, info: x.info });
  }
  return out;
}
/** El canal de quien juega desde afuera (no es un lugar de la ciudad). */
export const AFUERA = "afuera";

/** De quién es un personaje conectado, en la ciudad o en los juegos de afuera (para invitarlo a una sala). */
export function conectadoDe(personajeId: number): { u: number; nombre: string; afuera: boolean } | null {
  const c = conexiones.get(personajeId);
  if (c) return { u: c.info.u, nombre: c.info.nombre, afuera: false };
  for (const [u, x] of afuera) if (x.info.id === personajeId && juegaAfuera(u)) return { u, nombre: x.info.nombre, afuera: true };
  return null;
}

function avisarAfuera(cuenta: number, msg: RedEntra): number {
  if (!/^(sala|sabio|duelo|noche)/.test(msg.t)) return 0;
  let n = 0;
  for (const ws of afuera.get(cuenta)?.ws ?? []) {
    if (ws.readyState !== 1) continue;
    ws.send(JSON.stringify(msg));
    n++;
  }
  return n;
}

/**
 * La voz que va por la página (shared/voz.ts): son los únicos mensajes en binario. Cada quien habla desde una pantalla, y a esa se le
 * manda la voz de los demás; su teléfono la recuerda cada dos segundos con un byte suelto.
 */
const vozEn = new Map<number, WebSocket>(), conVoz = new WeakSet<WebSocket>();
let alHablar: (cuenta: number, trozo: Uint8Array) => void = () => {};
export const observarVoz = (fn: typeof alHablar) => void (alHablar = fn);
function oirVoz(ws: WebSocket, cuenta: number, b: RawData) {
  vozEn.set(cuenta, ws);
  if (!conVoz.has(ws)) {
    conVoz.add(ws);
    ws.once("close", () => vozEn.get(cuenta) === ws && vozEn.delete(cuenta));
  }
  if (Buffer.isBuffer(b) && b.length > 1) alHablar(cuenta, b);
}
/** Le manda un trozo de voz a alguien. Si su red va atrasada, se salta: llegaría tarde. Dice si salió. */
export function mandarVoz(cuenta: number, b: Uint8Array): boolean {
  const ws = vozEn.get(cuenta);
  if (ws?.readyState !== 1 || ws.bufferedAmount > 8000) return false;
  ws.send(b);
  return true;
}

/**
 * Lo que se oye de afuera: la voz, cuántos puntos lleva alguien en «Todos a la vez» (`{t:"voy",n}`, no más de cuatro por segundo) y cómo
 * apunta en el pool (`{t:"apunta",d}`, uno cada 90 ms). Cada cosa tiene su freno; lo que sobra se ignora.
 */
let alIr: (cuenta: number, puntos: number) => void = () => {};
export const observarPuntos = (fn: typeof alIr) => void (alIr = fn);
let alApuntar: (cuenta: number, d: number[]) => void = () => {};
export const observarApunta = (fn: typeof alApuntar) => void (alApuntar = fn);
const esApunta = (d: unknown): d is number[] => Array.isArray(d) && d.length >= 1 && d.length <= 6 && d.every((n) => Number.isInteger(n) && Math.abs(n) <= 1_100_000);
function oirDeAfuera(ws: WebSocket, cuenta: number) {
  let antes = 0, apunto = 0;
  ws.on("message", (b, binario) => {
    if (binario) return oirVoz(ws, cuenta, b);
    const ya = Date.now();
    try {
      const m = JSON.parse(String(b));
      if (m?.t === "voy" && ya - antes >= 250) {
        antes = ya;
        if (Number.isInteger(m.n) && m.n >= 0 && m.n < 1e7) alIr(cuenta, m.n);
      } else if (m?.t === "apunta" && ya - apunto >= 90) {
        apunto = ya;
        if (esApunta(m.d)) alApuntar(cuenta, m.d);
      }
    } catch {
      /* no era nada */
    }
  });
}

function conectarAfuera(ws: WebSocket, cuenta: number, info: VecinoInfo) {
  const mias = afuera.get(cuenta) ?? { pj: info.id, info, ws: new Set<WebSocket>() };
  mias.pj = info.id;
  mias.info = info;
  afuera.set(cuenta, mias);
  if (mias.ws.size >= MAX_AFUERA) [...mias.ws][0].close(4000, "otra");
  mias.ws.add(ws);
  oirDeAfuera(ws, cuenta);
  let vivo = true;
  ws.on("pong", () => (vivo = true));
  const latido = setInterval(() => {
    if (!vivo) return ws.terminate();
    vivo = false;
    ws.ping();
  }, 30_000);
  latido.unref?.();
  const salir = () => {
    clearInterval(latido);
    mias.ws.delete(ws);
    if (!mias.ws.size && afuera.get(cuenta) === mias) afuera.delete(cuenta);
  };
  ws.on("close", salir);
  ws.on("error", salir);
}

/** La sala de estas cuentas pasó a otro servidor (se publicó una versión nueva): se cierra su conexión con éste y su teléfono vuelve solo, con el otro. */
export function mandarAlOtroServidor(cuentas: number[]) {
  const de = new Set(cuentas);
  for (const u of de) for (const ws of afuera.get(u)?.ws ?? []) ws.close(OTRO_SERVIDOR);
  for (const c of conexiones.values()) if (de.has(c.info.u)) c.ws.close(OTRO_SERVIDOR);
}

/** Manda algo a una persona conectada (por su cuenta). Devuelve si estaba en la ciudad, en el templo o en las mesas de afuera. */
export function avisarA(cuenta: number, msg: RedEntra): boolean {
  let n = avisarAfuera(cuenta, msg);
  for (const c of conexiones.values()) {
    if (c.info.u !== cuenta || c.ws.readyState !== 1) continue;
    mandar(c, msg);
    n++;
  }
  return n > 0;
}

// ---------------------------------------------------------------- rutas: bloquear y sacar de la ciudad
const MAX_BLOQUEOS = 300;

export function registerRedRoutes(app: Express) {
  /** Personas que bloqueé (con el nombre de su sacerdote, si tiene). */
  async function misBloqueos(me: number) {
    const { rows } = await pool.query(
      `SELECT b.blocked_id, c.id AS personaje_id, c.name, u.display_name, u.username, b.blocked_id AS user_id
         FROM user_blocks b
         JOIN users u ON u.id = b.blocked_id
         LEFT JOIN game_characters c ON c.user_id = b.blocked_id AND c.game = $2
        WHERE b.blocker_id = $1
        ORDER BY b.created_at DESC`,
      [me, JERUSALEN_JUEGO],
    );
    return rows.map((r) => ({ personajeId: r.personaje_id == null ? null : Number(r.personaje_id), nombre: nombreDe(r) }));
  }

  /** El dueño (cuenta) de un personaje en línea. */
  async function cuentaDe(personajeId: number): Promise<number | null> {
    const { rows } = await pool.query(`SELECT user_id FROM game_characters WHERE id = $1 AND game = $2`, [personajeId, JERUSALEN_JUEGO]);
    return rows[0] ? Number(rows[0].user_id) : null;
  }

  app.get("/api/jerusalen/ciudad/bloqueos", async (req: Request, res: Response) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    try {
      res.setHeader("Cache-Control", "no-store");
      res.json({ bloqueados: await misBloqueos(req.user!.id) });
    } catch (err) {
      console.error("[ciudad-red] bloqueos:", err);
      res.sendStatus(500);
    }
  });

  // Bloquear a un jugador: dejan de verse y de oírse en la ciudad, en los dos sentidos.
  app.post("/api/jerusalen/ciudad/bloqueos", async (req: Request, res: Response) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const personajeId = Number(req.body?.personajeId);
    if (!Number.isInteger(personajeId) || personajeId <= 0) return res.status(400).json({ message: "Jugador no válido" });
    const me = req.user!.id;
    try {
      const otro = await cuentaDe(personajeId);
      if (otro === null) return res.status(404).json({ message: "Ese jugador ya no está en Jerusalén." });
      if (otro === me) return res.status(400).json({ message: "No puedes bloquearte a ti mismo." });
      const { rows } = await pool.query(`SELECT count(*)::int AS n FROM user_blocks WHERE blocker_id = $1`, [me]);
      if (Number(rows[0]?.n || 0) >= MAX_BLOQUEOS) return res.status(429).json({ message: "Ya bloqueaste a muchas personas." });
      await pool.query(`INSERT INTO user_blocks (blocker_id, blocked_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [me, otro]);
      aplicarBloqueo(me, otro, true);
      res.json({ bloqueados: await misBloqueos(me) });
    } catch (err) {
      console.error("[ciudad-red] bloquear:", err);
      res.sendStatus(500);
    }
  });

  app.delete("/api/jerusalen/ciudad/bloqueos/:personajeId", async (req: Request, res: Response) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const personajeId = Number(req.params.personajeId);
    if (!Number.isInteger(personajeId) || personajeId <= 0) return res.status(400).json({ message: "Jugador no válido" });
    const me = req.user!.id;
    try {
      const otro = await cuentaDe(personajeId);
      if (otro !== null) {
        await pool.query(`DELETE FROM user_blocks WHERE blocker_id = $1 AND blocked_id = $2`, [me, otro]);
        // si el otro también me bloqueó, seguimos sin vernos
        const { rows } = await pool.query(`SELECT 1 FROM user_blocks WHERE blocker_id = $1 AND blocked_id = $2`, [otro, me]);
        if (!rows.length) aplicarBloqueo(me, otro, false);
      }
      res.json({ bloqueados: await misBloqueos(me) });
    } catch (err) {
      console.error("[ciudad-red] desbloquear:", err);
      res.sendStatus(500);
    }
  });

  // Administración (desde el panel de denuncias): saca al personaje de la ciudad. No se borra
  // nada: puede seguir sirviendo en el templo y su casa queda en su barrio.
  app.delete("/api/jerusalen/admin/jugador/:id", async (req: Request, res: Response) => {
    if (!esAdmin(req)) return res.sendStatus(403);
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ message: "Jugador no válido" });
    try {
      const { rowCount } = await pool.query(`UPDATE game_characters SET city_banned_at = COALESCE(city_banned_at, now()) WHERE id = $1`, [id]);
      if (!rowCount) return res.status(404).json({ message: "Ese jugador ya no existe." });
      sacarDeLaCiudad(id, "La administración te sacó de la ciudad por una denuncia. Puedes seguir sirviendo en el templo.");
      res.json({ ok: true });
    } catch (err) {
      console.error("[ciudad-red] sacar:", err);
      res.sendStatus(500);
    }
  });

  // Para la pantalla: quién soy en la red (y si estoy fuera de la ciudad).
  app.get("/api/jerusalen/ciudad/red/estado", async (req: Request, res: Response) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    try {
      const ch = await personajeDe(req.user!.id);
      res.setHeader("Cache-Control", "no-store");
      res.json({ enLaCiudad: enLaCiudad(), conectado: !!ch && conexiones.has(ch.id) });
    } catch (err) {
      console.error("[ciudad-red] estado:", err);
      res.sendStatus(500);
    }
  });
}

export function registrarRedCiudad(server: Server, sesion: RequestHandler) {
  const wss = new WebSocketServer({ noServer: true, maxPayload: 1024, perMessageDeflate: false });

  server.on("upgrade", (req: IncomingMessage, socket: Duplex, head: Buffer) => {
    const ruta = (req.url || "").split("?")[0];
    if (ruta !== RED_RUTA) return; // otras conexiones (p. ej. la recarga de Vite) siguen su camino
    if (!mismoOrigen(req)) return rechazar(socket, 403, "Forbidden");
    if (conexiones.size + afuera.size >= MAX_CONEXIONES) return rechazar(socket, 503, "Service Unavailable");
    // la misma sesión de la web (cookie): se lee con el middleware de express-session
    sesion(req as unknown as Request, {} as Response, () => {
      const pasaporte = (req as unknown as { session?: { passport?: { user?: unknown } } }).session?.passport;
      const userId = Number(pasaporte?.user);
      if (!Number.isInteger(userId) || userId <= 0) return rechazar(socket, 401, "Unauthorized");
      const soloMesa = /[?&]mesa=1(&|$)/.test(req.url || "");
      void cargarJugador(userId, soloMesa)
        .then((j) => {
          if (!j) return rechazar(socket, 403, "Forbidden");
          if (soloMesa && j.suspendido) return rechazar(socket, 403, "Forbidden");
          wss.handleUpgrade(req, socket, head, (ws) => (soloMesa ? conectarAfuera(ws, userId, j.info) : conectar(ws, j)));
        })
        .catch((err) => {
          console.error("[ciudad-red] entrar:", err);
          rechazar(socket, 500, "Internal Server Error");
        });
    });
  });

  function conectar(ws: WebSocket, j: Jugador) {
    if (j.suspendido) {
      ws.send(JSON.stringify({ t: "fuera", motivo: "La administración te sacó de la ciudad por una denuncia. Puedes seguir sirviendo en el templo." } satisfies RedEntra));
      ws.close(4003, "fuera");
      setTimeout(() => ws.terminate(), 3000).unref?.();
      return;
    }
    const previa = conexiones.get(j.info.id);
    if (previa) {
      conexiones.delete(j.info.id);
      mandar(previa, { t: "fuera", motivo: "Abriste la ciudad en otra pantalla." });
      previa.ws.close(4000, "otra");
      setTimeout(() => previa.ws.terminate(), 3000).unref?.();
    }
    const c: Con = {
      ws,
      info: j.info,
      canal: "comun",
      a: 0,
      x: 41.8,
      z: 0,
      ry: 0,
      m: 0,
      bloqueos: j.bloqueos,
      conocidos: new Set(),
      ultimo: "",
      ultimoPos: 0,
      frases: [],
      gestos: [],
      vivo: true,
      barrioHash: "",
      posReal: false,
    };
    conexiones.set(j.info.id, c);
    arrancarRelojes();
    mandar(c, { t: "hola", yo: j.info.id, tick: RED_TICK_MS });
    ws.on("message", (data, binario) => (binario ? oirVoz(ws, c.info.u, data) : alRecibir(c, data)));
    ws.on("pong", () => {
      c.vivo = true;
    });
    ws.on("close", () => {
      if (conexiones.get(j.info.id) === c) {
        conexiones.delete(j.info.id);
        marcarEnTemplo(j.info.id, false);
      }
      pararRelojesSiNoHayNadie();
    });
    ws.on("error", () => ws.terminate());
  }
}
