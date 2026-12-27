/**
 * «Las siete columnas», la historia de «¿Quién es sabio?» (shared/sabio-columnas.ts): se juega con cuenta o sin ella, desde
 * /juegos/quien-es-sabio. Cada lámpara vive en memoria mientras se juega (server/sabio-columnas-motor.ts) y se olvida a la media
 * hora. Al terminar, con una cuenta aprobada se suma aquí mismo (server/juego-avance.ts); si no, su aparato recibe un sello
 * firmado (server/sello.ts) y lo entrega al entrar.
 */
import { randomUUID } from "node:crypto";
import { isIP } from "node:net";
import type { Express, Request, RequestHandler, Response } from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import { abierto } from "@shared/mesa/avance";
import { CAMINO_SABIO, FINAL, LLEVAR, esImplemento, implementosDe, type FinDeLampara, type RespuestaDeLampara } from "@shared/sabio-columnas";
import { cobrar, historiaDe } from "./juego-avance";
import { contestar, encender, nivelDe, seguir, usar, ver, type Lampara } from "./sabio-columnas-motor";
import { abrirSello, sellar } from "./sello";

const VIVE_MS = 30 * 60_000;
const CUANTAS = 3000;
const lamparas = new Map<string, Lampara>();
function limpiar(ahora: number) {
  for (const [id, x] of lamparas) if (ahora - x.tocada > VIVE_MS || lamparas.size > CUANTAS) lamparas.delete(id);
}
/** De qué conexión viene quien juega sin cuenta (Cloudflare manda la suya; req.ip es la del intermediario). */
const conexion = (req: Request) => {
  const cf = req.headers["cf-connecting-ip"];
  return ipKeyGenerator(typeof cf === "string" && isIP(cf) ? cf : req.ip || "");
};
/** La cuenta en que se suma: solo si ya está aprobada. */
const cuenta = (req: Request) => (req.isAuthenticated() && req.user!.isActive ? req.user!.id : null);

/** Lo que se ganó con la lámpara, en su cuenta o en un sello. */
async function cerrar(req: Request, x: Lampara, r: RespuestaDeLampara): Promise<RespuestaDeLampara> {
  if (!r.fin || r.fin.sello || r.fin.cuenta) return r;
  const u = cuenta(req), sello = sellar({ j: "sabio", h: r.fin.h, n: nivelDe(x.k), c: x.k });
  const suma = u === null ? null : await cobrar(u, abrirSello(sello)!).catch((err) => (console.error("[columnas]", err), null));
  const fin: FinDeLampara = { ...r.fin, sello: suma ? null : sello, cuenta: suma };
  // si la misma respuesta llega dos veces, sale lo mismo
  return (x.ultima = { ...r, fin });
}

export function registerSabioColumnasRoutes(app: Express) {
  const limite = rateLimit({
    windowMs: 60_000,
    max: 240,
    keyGenerator: (req: Request) => `columnas:${req.user?.id ?? conexion(req)}`,
    message: { message: "Espera un momento." },
    standardHeaders: true,
    legacyHeaders: false,
  }) as unknown as RequestHandler;
  const ruta = (nombre: string, fn: (req: Request, res: Response, ahora: number) => Promise<unknown>) =>
    app.post(`/api/sabio/columnas/${nombre}`, limite, (req, res) => {
      res.setHeader("Cache-Control", "no-store");
      fn(req, res, Date.now()).catch((err) => {
        console.error("[columnas]", err);
        if (!res.headersSent) res.sendStatus(500);
      });
    });
  const deQuien = (req: Request, res: Response, ahora: number): Lampara | null => {
    const x = lamparas.get(String(req.body?.id ?? ""));
    if (!x) return void res.status(404).json({ message: "Esta lámpara se quedó mucho tiempo sin aceite. Empieza otra vez." }), null;
    x.tocada = ahora;
    return x;
  };
  const manda = (res: Response, x: unknown) => (x ? res.json(x) : res.status(409).json({ message: "Eso ya no se puede en esta pregunta." }));

  ruta("empezar", async (req, res, ahora) => {
    const { k, llevo, vistas, historia } = (req.body ?? {}) as Record<string, unknown>, u = cuenta(req);
    if (!Number.isInteger(k) || (k as number) < 0 || (k as number) > FINAL) return res.sendStatus(400);
    // con cuenta, el servidor sabe por dónde va; sin cuenta, lo dice su aparato (y al sumarlo a una cuenta se vuelve a mirar)
    const h = u !== null ? await historiaDe(u, "sabio") : Array.isArray(historia) ? historia.slice(0, FINAL + 1).map(Number) : [];
    if (!abierto({ historia: h }, k as number, CAMINO_SABIO)) return res.status(409).json({ message: "Esa lámpara todavía no se abre." });
    const mios = implementosDe(h), llevar = [...new Set(Array.isArray(llevo) ? llevo.filter(esImplemento) : [])].filter((x) => mios.includes(x)).slice(0, LLEVAR);
    limpiar(ahora);
    const x = encender(randomUUID(), k as number, llevar, new Set(Array.isArray(vistas) ? vistas.slice(0, 300).map(String) : []), ahora);
    lamparas.set(x.id, x);
    res.json(ver(x, ahora));
  });
  ruta("responder", async (req, res, ahora) => {
    const x = deQuien(req, res, ahora);
    if (!x) return;
    const { n, elegida } = req.body, r = contestar(x, Number(n), Number.isInteger(elegida) ? elegida : null, ahora);
    manda(res, r && (await cerrar(req, x, r)));
  });
  ruta("seguir", async (req, res, ahora) => {
    const x = deQuien(req, res, ahora);
    if (x) manda(res, seguir(x, Number(req.body.n), ahora));
  });
  ruta("implemento", async (req, res, ahora) => {
    const x = deQuien(req, res, ahora);
    if (x) manda(res, esImplemento(req.body.cual) ? usar(x, req.body.cual, ahora) : null);
  });
}
