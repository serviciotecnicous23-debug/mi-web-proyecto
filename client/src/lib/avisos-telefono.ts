// Los avisos al teléfono (Web Push) de este navegador, sin React. Lo comparten el gancho hooks/use-push-notifications.ts
// (que usan «Avisos» del perfil y Jerusalén en línea), la salida de la cuenta (hooks/use-auth.ts) y la vuelta de la misma
// cuenta (la barra de abajo). Lo prueba server/perfil-avisos.test.ts.
//
// (27-dic-2026) En un teléfono que usan varios, la suscripción del navegador puede ser de otra cuenta, o de ninguna (si se
// borró la cuenta que la tenía). Por eso:
//   - «activados» solo si el servidor dice que la suscripción de este navegador es de la cuenta de ahora (esDeEstaCuenta);
//   - al salir, el servidor quita la de la cuenta que sale (soltarAvisosAlSalir). Antes, a ese teléfono le seguían llegando
//     sus mensajes privados con otra persona adentro;
//   - si esa misma cuenta vuelve a entrar en este navegador, se le devuelven solos (devolverAvisosAlVolver): solo si al
//     salir el servidor confirmó que eran suyos. Otra cuenta no: ve «Activar» en «Avisos».

import { aparatoDe } from "@shared/app-movil";

/**
 * Dónde se vuelven a permitir los avisos bloqueados. En el iPhone solo llegan desde el ícono de la pantalla de inicio, sin
 * barra de dirección: el permiso está en sus Ajustes, con el nombre corto de client/public/manifest.json. Igual en un
 * Android que la abre desde su ícono. En los demás, junto a la dirección. Lo usan «Avisos» del perfil y el juego.
 */
export function dondeSePermiten(): string {
  const aparato = aparatoDe(navigator.userAgent, navigator.maxTouchPoints);
  if (aparato === "iphone") return "Los avisos están bloqueados en este aparato. Para permitirlos, abre Ajustes → Notificaciones → «Avivando» y activa «Permitir notificaciones».";
  if (aparato === "android" && window.matchMedia?.("(display-mode: standalone)").matches) return "Los avisos están bloqueados en este aparato. Para permitirlos, abre la configuración del teléfono → Aplicaciones → «Avivando» → Notificaciones.";
  return "Tu navegador tiene los avisos bloqueados para esta página. Para permitirlos, toca el ícono junto a la dirección (el candado o el de ajustes) y permite las notificaciones.";
}

/** ¿Este navegador puede recibir avisos? (En el iPhone, solo desde el ícono de la pantalla de inicio.) */
export const navegadorConAvisos = (): boolean =>
  typeof window !== "undefined" && typeof navigator !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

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
  // (27-dic) con su plazo: la vuelta de los avisos (devolverAvisosAlVolver) espera esta respuesta, y no para siempre
  const corte = new AbortController();
  const reloj = setTimeout(() => corte.abort(), plazo);
  try {
    const r = await fetch("/api/push/unsubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      // si la página se cierra justo después de salir, el pedido llega igual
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

// (27-dic) Lo que todavía espera respuesta: las quitas de las salidas (pueden tardar más que la espera de la salida) y la
// vuelta que se está mandando. Con eso:
//   - la vuelta espera las quitas antes de leer la marca, que se anota recién con su respuesta;
//   - una salida nueva espera a que termine la vuelta que se está mandando antes de pedir su quita: si no, el servidor
//     podría guardarla después de quitarla, y los avisos de esa cuenta seguirían llegando a este aparato;
//   - `salidas` cuenta las salidas: una vuelta que empezó antes de otra salida ya no se manda (si se tocó otra vez «Cerrar
//     sesión» mientras la primera quita no contestaba, la vuelta de la primera devolvía los avisos tras la segunda).
let salidas = 0;
const quitasPendientes = new Set<Promise<number | null>>();
let devolucionEnCurso: Promise<boolean> | null = null;

/** Una salida ya pedida. Si la sesión no se cerró, `devolver()` les devuelve los avisos que quitó. */
export type Salida = { devolver: () => Promise<boolean> };

/**
 * Al salir de la cuenta, antes de cerrar la sesión: si este navegador tiene una suscripción, el servidor la quita de la
 * cuenta de la sesión, para que a este aparato no le lleguen más sus avisos. La suscripción del navegador y el permiso del
 * teléfono se quedan (nunca se llama a su unsubscribe()). Si el servidor confirma que era de esa cuenta, se anota su número
 * (el que dice el servidor) para devolvérselos si vuelve a entrar aquí. Espera como mucho `tope` ms y nunca falla: la
 * salida no se frena. El pedido sigue hasta `plazo` ms.
 * Si después /api/logout falla, `salida.devolver()` los devuelve a la cuenta que confirmó el servidor (no a la que esta
 * pestaña tiene guardada: con dos pestañas puede ser otra), cuando contesta, y solo si no empezó otra salida.
 */
export async function soltarAvisosAlSalir({ tope = 1500, plazo = 10_000 }: { tope?: number; plazo?: number } = {}): Promise<Salida> {
  const vez = ++salidas;
  let reloj: ReturnType<typeof setTimeout> | undefined;
  const espera = new Promise<void>((listo) => {
    reloj = setTimeout(listo, tope);
  });
  const trabajo = (async (): Promise<number | null> => {
    if (!navegadorConAvisos()) return null;
    const suscripcion = await suscripcionDelNavegador();
    if (!suscripcion) return null;
    if (devolucionEnCurso) await devolucionEnCurso;
    const respuesta = await quitarDelServidor(suscripcion.endpoint, plazo);
    // (27-dic) Solo con la confirmación del servidor y con el número que él dice. Si no se supo (sin internet, el servidor
    // se reiniciaba, la sesión ya no estaba), antes se anotaba la cuenta igual: a quien nunca activó los avisos le llegaban
    // solos al volver, y se borraba la marca de quien sí los tenía. Y con dos pestañas, la cuenta que esta tiene guardada
    // puede no ser la de la sesión. Sin confirmación, la marca de antes se queda como está.
    if (!respuesta?.quitada || !respuesta.cuenta) return null;
    anotarVuelta(respuesta.cuenta);
    return respuesta.cuenta;
  })().catch(() => null);
  quitasPendientes.add(trabajo);
  void trabajo.then(() => quitasPendientes.delete(trabajo));
  try {
    await Promise.race([trabajo, espera]);
  } finally {
    clearTimeout(reloj);
  }
  return {
    devolver: async () => {
      const cuenta = await trabajo;
      return cuenta !== null && vez === salidas ? devolverAvisosAlVolver(cuenta, vez) : false;
    },
  };
}

/**
 * Cuando la misma cuenta que salió con los avisos puestos vuelve a entrar en este navegador: si el permiso sigue concedido
 * y el navegador sigue suscrito, la suscripción se manda otra vez al servidor, una sola vez, y la marca se borra. Si no se
 * pudo mandar (sin conexión), se intenta la próxima vez que se abra la página. Otra cuenta no los recibe solos.
 * `vez`: la última salida que esta vuelta conoce (si empieza otra, ya no se manda). true si se devolvieron.
 */
export async function devolverAvisosAlVolver(cuenta: number | null | undefined, vez = salidas): Promise<boolean> {
  // (27-dic) si la quita de una salida todavía no contestó (tardó más que la espera de la salida, y la salida falló),
  // primero su respuesta: es la que anota la marca
  if (quitasPendientes.size) await Promise.all([...quitasPendientes]);
  if (vez !== salidas || devolucionEnCurso || !cuenta || cuentaQueVuelve() !== cuenta || !navegadorConAvisos()) return false;
  const devolucion = (async () => {
    const suscripcion = Notification.permission === "granted" ? await suscripcionDelNavegador() : null;
    // mientras se leía empezó otra salida: decide ella
    if (vez !== salidas) return false;
    if (!suscripcion) {
      // sin permiso o sin suscripción ya no hay qué devolver: verá «Activar» en «Avisos»
      olvidarVuelta();
      return false;
    }
    if (!(await guardarEnElServidor(suscripcion))) return false;
    olvidarVuelta();
    return true;
  })().catch(() => false);
  devolucionEnCurso = devolucion;
  try {
    return await devolucion;
  } finally {
    if (devolucionEnCurso === devolucion) devolucionEnCurso = null;
  }
}
