/**
 * Los avisos de este aparato al salir de la cuenta (27-dic-2026). /api/logout recibe la dirección de la suscripción del
 * navegador (`endpoint`) y la quita solo de la cuenta que sale: en un teléfono que usan varios, a ese aparato le seguían
 * llegando sus mensajes privados con otra persona adentro.
 *
 * Va en el mismo pedido que cierra la sesión. Antes se pedía aparte, justo antes de salir, y con la red lenta o dos toques
 * seguidos en «Cerrar sesión» la suscripción podía quedar puesta a nombre de quien salió.
 *
 * La respuesta dice si era de esa cuenta (`quitada`) y de cuál (`cuenta`): el navegador lo anota para devolvérsela si esa
 * misma cuenta vuelve a entrar en ese aparato (client/src/lib/avisos-telefono.ts). Lo prueban server/salir.test.ts (con
 * express, express-session y passport de verdad) y server/perfil-avisos.test.ts.
 */
import type { Request, Response } from "express";

/** Lo que /api/logout contesta de los avisos de este aparato. null: no había qué quitar, o no se supo. */
export type AvisosAlSalir = { quitada: boolean; cuenta: number } | null;

/** Borra la suscripción `endpoint` de la cuenta `userId` (solo de ella) y dice cuántas borró: storage.deletePushSubscription. */
export type BorrarSuscripcion = (userId: number, endpoint: string) => Promise<number>;

/** El largo máximo de dirección que se acepta (las de verdad miden unos cientos de caracteres). */
export const LARGO_MAXIMO_DE_DIRECCION = 4096;

/** Del fallo, solo su código: el error entero de la base lleva lo que se buscaba (la dirección y el número de la cuenta). */
const codigoDelFallo = (err: unknown) =>
  (err as { cause?: { code?: string } })?.cause?.code ?? (err as { code?: string })?.code ?? "?";

/**
 * Quita la suscripción `endpoint` de la cuenta que salió (`cuenta`, tomada de la sesión antes de cerrarla). Nunca falla: si
 * la base no contesta, lo anota en el registro y devuelve null.
 */
export async function quitarAvisosAlSalir(borrar: BorrarSuscripcion, cuenta: number | null | undefined, endpoint: unknown): Promise<AvisosAlSalir> {
  if (!cuenta || typeof endpoint !== "string" || !endpoint || endpoint.length > LARGO_MAXIMO_DE_DIRECCION) return null;
  try {
    return { quitada: (await borrar(cuenta, endpoint)) > 0, cuenta };
  } catch (err) {
    console.error("[salir] No se pudo quitar la suscripción de avisos:", codigoDelFallo(err));
    return null;
  }
}

/**
 * POST /api/logout. passport cierra la sesión en dos pasos (node_modules/passport/lib/sessionmanager.js): la guarda sin la
 * cuenta y después la cambia por una nueva. Si solo falló el segundo, la sesión ya es otra (`req.sessionID` cambió) y la
 * cuenta ya salió: contesta que sí. Si falló el primero, la cuenta puede seguir adentro: contesta 500.
 *
 * Los avisos se quitan de la cuenta que sale en los dos casos: quien toca «Cerrar sesión» se va de este aparato, y sus
 * mensajes no deben seguir saliendo en él aunque la base haya fallado a mitad de camino (antes, si fallaba el segundo
 * paso, la sesión quedaba cerrada con la suscripción puesta, y ya no había cuenta para quitarla). Si de verdad se quedó
 * adentro, el navegador se los devuelve la próxima vez que abra la página (la respuesta dice de qué cuenta eran).
 */
export function salirDeLaCuenta(borrar: BorrarSuscripcion) {
  return (req: Request, res: Response) => {
    const cuenta = req.isAuthenticated() ? req.user!.id : null;
    const sesion = req.sessionID;
    req.logout((err) => {
      // nada de aquí puede quedar sin atrapar: una promesa rechazada sin atrapar tumba todo el servidor
      void (async () => {
        const cerrada = !err || req.sessionID !== sesion;
        if (err) console.error(cerrada ? "[salir] La sesión se cerró, pero no se pudo borrar la vieja:" : "[salir] No se pudo cerrar la sesión:", codigoDelFallo(err));
        const avisos = await quitarAvisosAlSalir(borrar, cuenta, req.body?.endpoint);
        if (!cerrada) return res.status(500).json({ message: "Error al cerrar sesión", avisos });
        res.json({ ok: true, avisos });
      })().catch((fallo) => {
        console.error("[salir] Falló la salida:", codigoDelFallo(fallo));
        if (!res.headersSent) res.status(500).json({ message: "Error al cerrar sesión" });
      });
    });
  };
}
