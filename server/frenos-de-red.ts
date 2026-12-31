/**
 * Los frenos por conexión de internet. En la iglesia muchos entran por la misma wifi, así que los números son anchos: cuidan los
 * correos del día y la base sin dejar a un grupo afuera. Viven en la memoria del proceso y empiezan de cero al publicar.
 */
import { isIP } from "node:net";
import type { Request, RequestHandler } from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";

const QUINCE_MINUTOS = 15 * 60_000, HORA = 60 * 60_000;

/** De qué conexión viene: en Render, Cloudflare la pone en CF-Connecting-IP (y la sobrescribe si alguien la manda); req.ip es la del intermediario. */
export const claveDeRed = (req: Request): string => {
  const cf = req.headers["cf-connecting-ip"];
  return ipKeyGenerator(typeof cf === "string" && isIP(cf) ? cf : req.ip || "");
};

const deQuinceMinutos = (max: number, soloFallos: boolean) =>
  rateLimit({
    windowMs: QUINCE_MINUTOS,
    max,
    skipSuccessfulRequests: soloFallos,
    keyGenerator: claveDeRed,
    message: { message: "Demasiados intentos. Intenta de nuevo en 15 minutos." },
    standardHeaders: true,
    legacyHeaders: false,
  }) as RequestHandler;
/** Cuentan solo los fallos: entrar bien (muchos miembros a la vez en un culto) no gasta el cupo; probar contraseñas sí. */
export const frenoDeFallos = (max: number) => deQuinceMinutos(max, true);
/** Cuentan todos: cada pedido es un correo o un mensaje que alguien tiene que leer. */
export const frenoDePedidos = (max: number) => deQuinceMinutos(max, false);

/** De las cuentas nuevas de una conexión en una hora, a cuántas les sale solo el correo para confirmar; las demás lo piden con «Enviar enlace». */
export const CUENTAS_CON_CORREO = 25;
/** Y cuántas se pueden crear. */
export const CUENTAS_POR_HORA = 60;
export function crearFrenoDeRegistros(reloj: () => number = Date.now) {
  const redes = new Map<string, number[]>();
  const deLaHora = (red: string) => (redes.get(red) ?? []).filter((t) => reloj() - t < HORA);
  return {
    cabe: (red: string) => deLaHora(red).length < CUENTAS_POR_HORA,
    /** Anota una cuenta que ya se creó. Devuelve si le sale el correo. */
    anota(red: string): boolean {
      const suyas = [...deLaHora(red), reloj()];
      redes.set(red, suyas);
      if (redes.size > 2000) for (const r of redes.keys()) if (!deLaHora(r).length) redes.delete(r);
      return suyas.length <= CUENTAS_CON_CORREO;
    },
  };
}
