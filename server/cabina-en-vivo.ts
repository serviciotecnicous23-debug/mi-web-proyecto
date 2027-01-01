/**
 * El canal de la Cabina (GET /api/radio/cabina/en-vivo): una conexión que queda abierta y por la que llegan al momento los
 * mensajes de los oyentes y los cambios del guion hechos en otro aparato. Es el mismo sistema que el de Mensajes (server/chat.ts).
 */
import type { Express, Request, Response } from "express";
import { administraWeb } from "@shared/roles";

export const esDeLaCabina = (req: Request) => req.isAuthenticated() && !req.user!.pendienteRevision && administraWeb(req.user!.role);

const CABEN = 16; // (por persona: cada aparato abre dos, el guion y los mensajes, y quedan los que se fueron sin despedirse)
type Canal = { res: Response; quien: number; equipo: string };
const canales = new Set<Canal>();
let latido: NodeJS.Timeout | null = null;

const escribir = ({ res }: Canal, lo: string) => {
  try {
    res.write(lo);
  } catch {
    // (se quita al cerrarse)
  }
};

/** Avisa a los que están en la Cabina. `a`: solo a una persona; `menos`: el aparato que ya lo sabe porque lo hizo él. */
export function avisarCabina(evento: string, datos: unknown, { a, menos }: { a?: number; menos?: string } = {}) {
  const lo = `event: ${evento}\ndata: ${JSON.stringify(datos)}\n\n`;
  for (const c of canales) if ((a == null || c.quien === a) && (!menos || c.equipo !== menos)) escribir(c, lo);
}

/** Corta los de una cuenta (al cambiar la contraseña o borrarla): vuelven solos si su sesión sigue valiendo. */
export function cerrarCabinaDe(userId: number) {
  for (const c of canales) if (c.quien === userId) c.res.end();
}

const nombreDeEquipo = (x: unknown) => (typeof x === "string" && /^[\w-]{6,40}$/.test(x) ? x : "");
/** El aparato que manda un cambio (cabecera X-Equipo). */
export const equipoQueManda = (req: Request) => nombreDeEquipo(req.get("x-equipo"));

export function registrarCabinaEnVivo(app: Express) {
  app.get("/api/radio/cabina/en-vivo", (req, res) => {
    if (!esDeLaCabina(req)) return res.sendStatus(req.isAuthenticated() ? 403 : 401);
    res.status(200);
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform"); // (no-transform: que la compresión no retenga los avisos)
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();
    const canal: Canal = { res, quien: req.user!.id, equipo: nombreDeEquipo(req.query.equipo) };
    const suyos = [...canales].filter((c) => c.quien === canal.quien);
    if (suyos.length >= CABEN) {
      canales.delete(suyos[0]);
      suyos[0].res.end();
    }
    canales.add(canal);
    escribir(canal, "retry: 4000\n\nevent: listo\ndata: {}\n\n");
    latido ??= setInterval(() => canales.forEach((c) => escribir(c, ": sigo\n\n")), 25_000).unref();
    req.on("close", () => canales.delete(canal));
  });
}
