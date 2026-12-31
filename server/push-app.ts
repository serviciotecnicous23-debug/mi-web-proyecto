/**
 * Los avisos a la aplicación de Android (Firebase Cloud Messaging, HTTP v1). La vista web de Android no trae Web Push: el
 * teléfono se registra en Firebase y su dirección llega como una suscripción más, con `endpoint` = «fcm:» y el código del
 * aparato. Así, todo lo que ya manda, cuenta, quita y borra avisos (server/push.ts y quienes lo usan) vale también para la
 * aplicación, sin otra tabla.
 *
 * FCM_CUENTA: la clave de la cuenta de servicio de Firebase (su JSON, en base64 y en un solo renglón). Sin ella, los avisos de
 * la aplicación quedan apagados y los del navegador siguen igual. Lo prueba server/push-app.test.ts.
 */
import { createSign } from "node:crypto";
import { CANAL_DE_LA_APP, PREFIJO_APP } from "@shared/avisos-app";

type Cuenta = { project_id: string; client_email: string; private_key: string };
type Aviso = { title: string; body: string; url?: string; tag?: string };

const GOOGLE = "https://oauth2.googleapis.com/token";

function leerCuenta(texto: string | undefined): Cuenta | null {
  const t = texto?.trim();
  if (!t) return null;
  try {
    const c = JSON.parse(t.startsWith("{") ? t : Buffer.from(t, "base64").toString("utf8"));
    if (c?.project_id && c?.client_email && c?.private_key) return c;
  } catch {
    // se dice abajo, sin mostrar lo que traía
  }
  console.error("[push] FCM_CUENTA no se pudo leer: los avisos de la aplicación quedan apagados");
  return null;
}

const cuenta = leerCuenta(process.env.FCM_CUENTA);
export const appConfigurada = !!cuenta;
if (appConfigurada) console.log("[push] Avisos de la aplicación encendidos");

// ---------- El permiso de Google (dura una hora; se pide otro cinco minutos antes) ----------

let permiso: { valor: string; vence: number } | null = null;
let pidiendo: Promise<string> | null = null;
const b64 = (x: unknown) => Buffer.from(JSON.stringify(x)).toString("base64url");

async function pedirPermiso(c: Cuenta): Promise<string> {
  const ahora = Math.floor(Date.now() / 1000);
  const cuerpo = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({ iss: c.client_email, scope: "https://www.googleapis.com/auth/firebase.messaging", aud: GOOGLE, iat: ahora, exp: ahora + 3600 })}`;
  const firma = createSign("RSA-SHA256").update(cuerpo).sign(c.private_key, "base64url");
  const r = await fetch(GOOGLE, {
    method: "POST",
    signal: AbortSignal.timeout(10_000),
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${cuerpo}.${firma}` }),
  });
  const d = (await r.json().catch(() => null)) as { access_token?: string; expires_in?: number } | null;
  if (!r.ok || !d?.access_token) throw new Error(`Google no dio el permiso (${r.status})`);
  permiso = { valor: d.access_token, vence: Date.now() + (Number(d.expires_in) || 3600) * 1000 - 300_000 };
  return permiso.valor;
}
/** Si salen muchos avisos a la vez, el permiso se pide una sola vez. */
const permisoVigente = (c: Cuenta) =>
  permiso && permiso.vence > Date.now()
    ? Promise.resolve(permiso.valor)
    : (pidiendo ??= pedirPermiso(c).finally(() => {
        pidiendo = null;
      }));

// ---------- Mandar ----------

/** Adónde lleva el aviso al tocarlo: solo páginas de la web. */
const rutaDe = (url: string | undefined) => (url && /^\/(?![/\\])/.test(url) ? url.slice(0, 500) : "/");

/**
 * Manda un aviso al teléfono de `endpoint` («fcm:…»). false: ese teléfono ya no tiene la aplicación, o se registró otra vez, y
 * hay que quitarlo. Con cualquier otro fallo devuelve true: puede ser pasajero.
 */
export async function mandarALaApp(endpoint: string, aviso: Aviso, ttl?: number): Promise<boolean> {
  if (!cuenta) return true;
  const mensaje = JSON.stringify({
    message: {
      token: endpoint.slice(PREFIJO_APP.length),
      notification: { title: aviso.title, body: aviso.body },
      data: { ruta: rutaDe(aviso.url) },
      android: {
        priority: "HIGH",
        ...(ttl ? { ttl: `${Math.round(ttl)}s` } : {}),
        notification: { channel_id: CANAL_DE_LA_APP, ...(aviso.tag ? { tag: aviso.tag } : {}) },
      },
    },
  });
  const manda = async () =>
    fetch(`https://fcm.googleapis.com/v1/projects/${cuenta.project_id}/messages:send`, {
      method: "POST",
      signal: AbortSignal.timeout(10_000),
      headers: { authorization: `Bearer ${await permisoVigente(cuenta)}`, "content-type": "application/json" },
      body: mensaje,
    });
  try {
    let r = await manda();
    if (r.status === 401) {
      permiso = null;
      r = await manda();
    }
    if (r.ok) return true;
    const texto = await r.text().catch(() => "");
    if (/"(UNREGISTERED|SENDER_ID_MISMATCH)"/.test(texto) || (r.status === 400 && /registration token/i.test(texto))) return false;
    console.error(`[push] La aplicación no recibió el aviso (${r.status})`);
  } catch (err) {
    console.error("[push] A la aplicación:", err instanceof Error ? err.message : "falló");
  }
  return true;
}
