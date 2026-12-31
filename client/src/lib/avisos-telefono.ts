// Los avisos al teléfono (Web Push) de este navegador, sin React. Lo comparten el gancho hooks/use-push-notifications.ts
// (que usan «Avisos» del perfil y Jerusalén en línea), la salida de la cuenta (hooks/use-auth.ts) y la vuelta de la misma
// cuenta (la barra de abajo). Lo prueba server/perfil-avisos.test.ts.
//
// (27-dic-2026) En un teléfono que usan varios, la suscripción del navegador puede ser de otra cuenta, o de ninguna (si se
// borró la cuenta que la tenía). Por eso:
//   - «activados» solo si el servidor dice que la suscripción de este navegador es de la cuenta de ahora (esDeEstaCuenta);
//   - al salir, /api/logout quita la de la cuenta que sale en el mismo paso en que cierra la sesión: el navegador le pasa la
//     dirección (direccionParaSalir). Antes, a ese teléfono le seguían llegando sus mensajes privados con otra persona
//     adentro;
//   - si esa misma cuenta vuelve a entrar en este navegador, se le devuelven solos (devolverAvisosAlVolver): solo si al
//     salir el servidor confirmó que eran suyos (anotarSalida). Otra cuenta no: ve «Activar» en «Avisos».

import { aparatoDe } from "@shared/app-movil";
import { enLaApp } from "./en-la-app";

/**
 * Dónde se vuelven a permitir los avisos bloqueados. En el iPhone solo llegan desde el ícono de la pantalla de inicio, sin
 * barra de dirección: el permiso está en sus Ajustes, con el nombre corto de client/public/manifest.json. Igual en un
 * Android que la abre desde su ícono. En los demás, junto a la dirección. Lo usan «Avisos» del perfil y el juego.
 */
export function dondeSePermiten(): string {
  if (enLaApp()) return "Los avisos están bloqueados en este teléfono. Para permitirlos, abre la configuración del teléfono → Aplicaciones → «Avivando el Fuego» → Notificaciones.";
  const aparato = aparatoDe(navigator.userAgent, navigator.maxTouchPoints);
  if (aparato === "iphone") return "Los avisos están bloqueados en este aparato. Para permitirlos, abre Ajustes → Notificaciones → «Avivando» y activa «Permitir notificaciones».";
  if (aparato === "android" && window.matchMedia?.("(display-mode: standalone)").matches) return "Los avisos están bloqueados en este aparato. Para permitirlos, abre la configuración del teléfono → Aplicaciones → «Avivando» → Notificaciones.";
  return "Tu navegador tiene los avisos bloqueados para esta página. Para permitirlos, toca el ícono junto a la dirección (el candado o el de ajustes) y permite las notificaciones.";
}

/** ¿Este navegador puede recibir avisos? (En el iPhone, solo desde el ícono de la pantalla de inicio.) */
export const navegadorConAvisos = (): boolean =>
  typeof window !== "undefined" && typeof navigator !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

/** Lo que contesta /api/push/vapid-key: si el servidor puede avisar a los navegadores (`configured`) y a la aplicación (`app`). */
export type AvisosDelServidor = { key?: string; configured?: boolean; app?: boolean };
/** ¿El servidor puede mandarle avisos a este aparato? undefined mientras no se sabe. */
export const servidorConAvisos = (d: AvisosDelServidor | undefined): boolean | undefined => d && !!(enLaApp() ? d.app : d.configured && d.key);

/** La suscripción que ya tiene este navegador, sin esperar a que el trabajador de fondo termine de prepararse. */
export async function suscripcionDelNavegador(): Promise<PushSubscription | null> {
  const registro = await navigator.serviceWorker.getRegistration();
  return (await registro?.pushManager.getSubscription()) ?? null;
}

/**
 * «Reintentar» de «Avisos»: main.tsx registra el trabajador de fondo (/sw.js) una sola vez al abrir la página y, si falla,
 * solo lo anota en la consola. Si este navegador no lo tiene registrado, se registra otra vez, igual que allí. false si no
 * se pudo.
 */
export async function registrarTrabajadorSiFalta(): Promise<boolean> {
  try {
    if (await navigator.serviceWorker.getRegistration()) return true;
    await navigator.serviceWorker.register("/sw.js");
    return true;
  } catch {
    return false;
  }
}

/** La huella de la dirección de una suscripción: SHA-256 en hexadecimal. El servidor hace la misma cuenta (server/routes.ts). */
export async function huellaDeAviso(endpoint: string): Promise<string> {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(endpoint)));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

// si la ventana y el gancho preguntan a la vez por la misma suscripción, va una sola pregunta
const preguntas = new Map<string, Promise<boolean | null>>();

/**
 * ¿El servidor tiene esta suscripción para la cuenta de ahora? null si no se pudo saber (sin conexión, el servidor falló o
 * tardó más de `tope` ms). Va por GET, para que también pueda preguntarlo una cuenta en revisión (server/cuenta-en-revision.ts
 * solo le cierra lo que escribe), y con la huella de la dirección: la dirección no viaja en la URL.
 */
export function esDeEstaCuenta(endpoint: string, tope = 8000): Promise<boolean | null> {
  const ya = preguntas.get(endpoint);
  if (ya) return ya;
  const pregunta = (async () => {
    const corte = new AbortController();
    const reloj = setTimeout(() => corte.abort(), tope);
    try {
      const r = await fetch(`/api/push/es-mia?huella=${await huellaDeAviso(endpoint)}`, { credentials: "include", cache: "no-store", signal: corte.signal });
      if (!r.ok) return null;
      const datos = (await r.json()) as { mia?: unknown } | null;
      return typeof datos?.mia === "boolean" ? datos.mia : null;
    } catch {
      return null;
    } finally {
      clearTimeout(reloj);
      preguntas.delete(endpoint);
    }
  })();
  preguntas.set(endpoint, pregunta);
  return pregunta;
}

/** Manda la suscripción al servidor para la cuenta de ahora: si estaba guardada para otra cuenta, pasa a esta. true si la guardó. */
export async function guardarEnElServidor(suscripcion: PushSubscription): Promise<boolean> {
  try {
    const { endpoint, keys } = suscripcion.toJSON();
    const r = await fetch("/api/push/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ endpoint, keys }),
    });
    return r.ok;
  } catch {
    return false;
  }
}

/** Lo que contesta el servidor al quitar una suscripción: si era de la cuenta de la sesión, y el número de esa cuenta. */
export type Quitada = { quitada: boolean; cuenta: number | null };

/**
 * Le pide al servidor que quite esta suscripción de la cuenta de la sesión (solo de ella). `quitada` true: era de esa
 * cuenta y ya no está; false: no era suya. `cuenta`: el número de la cuenta de la sesión, como lo dice el servidor. null si
 * no se supo (sin conexión, el servidor falló o no contestó en `plazo` ms).
 */
export async function quitarDelServidor(endpoint: string, plazo = 10_000): Promise<Quitada | null> {
  // (27-dic) con su plazo: «Desactivar» de «Avisos» espera esta respuesta, y no para siempre
  const corte = new AbortController();
  const reloj = setTimeout(() => corte.abort(), plazo);
  try {
    const r = await fetch("/api/push/unsubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      // si la página se cierra justo después, el pedido llega igual
      keepalive: true,
      body: JSON.stringify({ endpoint }),
      signal: corte.signal,
    });
    if (!r.ok) return null;
    const datos = (await r.json().catch(() => null)) as { quitada?: unknown; cuenta?: unknown } | null;
    if (typeof datos?.quitada !== "boolean") return null;
    const cuenta = typeof datos.cuenta === "number" && Number.isInteger(datos.cuenta) && datos.cuenta > 0 ? datos.cuenta : null;
    return { quitada: datos.quitada, cuenta };
  } catch {
    return null;
  } finally {
    clearTimeout(reloj);
  }
}

// ---------------------------------------------------------------- salir y volver a entrar

const MARCA = "avivando:avisos-al-volver";

/** La cuenta que salió de este navegador con los avisos puestos (solo su número), o null. */
export function cuentaQueVuelve(): number | null {
  try {
    const n = Number(localStorage.getItem(MARCA));
    return Number.isInteger(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}
function anotarVuelta(cuenta: number) {
  try {
    localStorage.setItem(MARCA, String(cuenta));
  } catch {
    // sin almacenamiento (modo privado): al volver a entrar, la persona los activa en «Avisos»
  }
}
function olvidarVuelta() {
  try {
    localStorage.removeItem(MARCA);
  } catch {
    // igual que arriba
  }
}

/**
 * Al salir de la cuenta: la dirección de la suscripción de este navegador, para que /api/logout la quite de la cuenta que
 * sale en el mismo paso en que cierra la sesión (server/avisos-al-salir.ts). La suscripción del navegador y el permiso del
 * teléfono se quedan (nunca se llama a su unsubscribe()). null si este navegador no tiene avisos, o si no contesta en
 * `tope` ms: la salida no se frena.
 */
export async function direccionParaSalir({ tope = 1500 }: { tope?: number } = {}): Promise<string | null> {
  if (!navegadorConAvisos()) return null;
  let reloj: ReturnType<typeof setTimeout> | undefined;
  const espera = new Promise<null>((listo) => {
    reloj = setTimeout(() => listo(null), tope);
  });
  try {
    return await Promise.race([suscripcionDelNavegador().then((s) => s?.endpoint || null, () => null), espera]);
  } finally {
    clearTimeout(reloj);
  }
}

/**
 * Lo que contestó /api/logout de los avisos de este aparato. Si el servidor confirma que eran de la cuenta que salió, se
 * anota su número (el que dice él: con dos pestañas, la cuenta que esta tiene guardada puede no ser la de la sesión) para
 * devolvérselos si vuelve a entrar aquí. Si no eran suyos o no se supo, la marca de antes se queda como está: antes se
 * anotaba la cuenta igual, y a quien nunca activó los avisos le llegaban solos al volver, y se borraba la marca de quien
 * sí los tenía.
 */
export function anotarSalida(avisos: unknown): void {
  const a = avisos && typeof avisos === "object" ? (avisos as { quitada?: unknown; cuenta?: unknown }) : null;
  if (a?.quitada === true && typeof a.cuenta === "number" && Number.isInteger(a.cuenta) && a.cuenta > 0) anotarVuelta(a.cuenta);
}

let devolviendo = false;

/**
 * Cuando la misma cuenta que salió con los avisos puestos vuelve a entrar en este navegador: si el permiso sigue concedido
 * y el navegador sigue suscrito, la suscripción se manda otra vez al servidor, una sola vez, y la marca se borra. Si no se
 * pudo mandar (sin conexión), se intenta la próxima vez que se abra la página. Otra cuenta no los recibe solos.
 * true si se devolvieron.
 */
export async function devolverAvisosAlVolver(cuenta: number | null | undefined): Promise<boolean> {
  if (devolviendo || !cuenta || cuentaQueVuelve() !== cuenta || !navegadorConAvisos()) return false;
  devolviendo = true;
  try {
    const suscripcion = Notification.permission === "granted" ? await suscripcionDelNavegador() : null;
    if (!suscripcion) {
      // sin permiso o sin suscripción ya no hay qué devolver: verá «Activar» en «Avisos»
      olvidarVuelta();
      return false;
    }
    if (!(await guardarEnElServidor(suscripcion))) return false;
    olvidarVuelta();
    return true;
  } catch {
    return false;
  } finally {
    devolviendo = false;
  }
}
