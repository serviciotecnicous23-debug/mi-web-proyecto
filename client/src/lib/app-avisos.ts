/**
 * Los avisos al teléfono dentro de la aplicación de Android. La vista web no trae Web Push: aquí se ponen con sus nombres de
 * siempre (`Notification`, `PushManager`, `registration.pushManager`) y por detrás los da Firebase, con el complemento
 * «PushNotifications». El resto de la web (lib/avisos-telefono.ts, «Avisos» del perfil, Jerusalén en línea, la salida de la
 * cuenta) no cambia: para ella, este teléfono es una suscripción más, con la dirección «fcm:…» (server/push-app.ts).
 *
 * Lo pone app-puente.tsx antes de pintar la página, y solo si la aplicación instalada trae el complemento (la 1.0.0 no lo trae).
 * Lo prueba app-avisos.test.ts.
 */
import { CANAL_DE_LA_APP, PREFIJO_APP } from "@shared/avisos-app";
import { esDeEstaCuenta, guardarEnElServidor, quitarDelServidor } from "./avisos-telefono";

export type PuenteDeAvisos = {
  nativo<T>(metodo: string, datos?: unknown): Promise<T>;
  oir(evento: string, aviso: (datos: any) => void): void;
  /** Cómo se llama el canal en los ajustes del teléfono, en la lengua de la persona. */
  canal(): { name: string; description: string };
  /** Abre una página de la web, sin recargar. */
  ir(ruta: string): void;
  /** Un aviso que llega con la aplicación abierta: el teléfono no lo muestra, lo muestra la página. */
  mostrar(aviso: { titulo: string; texto: string; ruta: string | null }): void;
};

/** El código que Firebase le dio a este teléfono, si la persona activó los avisos. */
const GUARDADO = "avivando:codigo-de-avisos";
const PLAZO = 20_000;

const permisoDe = (r: { receive?: string } | null | undefined): NotificationPermission => (r?.receive === "granted" || r?.receive === "denied" ? r.receive : "default");
const rutaDe = (datos: any): string | null => (typeof datos?.ruta === "string" && /^\/(?![/\\])/.test(datos.ruta) ? datos.ruta : null);

export async function prepararAvisos({ nativo, oir, canal, ir, mostrar }: PuenteDeAvisos): Promise<void> {
  let permiso = "default" as NotificationPermission;
  let codigo: string | null = null;
  try {
    codigo = localStorage.getItem(GUARDADO);
  } catch {
    // sin almacenamiento: vale mientras la aplicación siga abierta
  }
  const guardar = (nuevo: string | null) => {
    codigo = nuevo;
    try {
      if (nuevo) localStorage.setItem(GUARDADO, nuevo);
      else localStorage.removeItem(GUARDADO);
    } catch {
      // igual que arriba
    }
  };

  // ---------- el código del teléfono ----------
  const esperan = new Set<(c: string | null) => void>();
  const llego = (nuevo: string | null) => {
    if (esperan.size) return esperan.forEach((f) => f(nuevo));
    if (nuevo && codigo && nuevo !== codigo) void cambiar(codigo, nuevo);
  };
  oir("registration", (d) => llego(typeof d?.value === "string" && d.value ? d.value : null));
  oir("registrationError", () => llego(null));

  /** Le pide a Firebase el código de este teléfono. null si no lo dio (sin conexión, o un teléfono sin los servicios de Google). */
  const registrarse = () =>
    new Promise<string | null>((listo) => {
      const fin = (c: string | null) => {
        clearTimeout(reloj);
        esperan.delete(fin);
        listo(c);
      };
      const reloj = setTimeout(() => fin(null), PLAZO);
      esperan.add(fin);
      nativo("register").catch(() => fin(null));
    });

  // 4: suena y asoma; 0: con la pantalla bloqueada no enseña lo que dice
  const crearCanal = () => nativo("createChannel", { ...canal(), id: CANAL_DE_LA_APP, importance: 4, visibility: 0, vibration: true }).catch(() => {});

  const suscripcion = (c: string) =>
    ({
      endpoint: PREFIJO_APP + c,
      expirationTime: null,
      toJSON: () => ({ endpoint: PREFIJO_APP + c, keys: { p256dh: "app", auth: "app" } }),
      unsubscribe: async () => {
        guardar(null);
        await nativo("unregister").catch(() => {});
        return true;
      },
    }) as unknown as PushSubscription;

  /** Firebase cambia el código de vez en cuando: el nuevo pasa a la cuenta que tenía el de antes. Si no se pudo, queda para la próxima. */
  const cambiar = async (antes: string, nuevo: string) => {
    const mia = await esDeEstaCuenta(PREFIJO_APP + antes);
    if (mia === null || (mia && !(await guardarEnElServidor(suscripcion(nuevo))))) return;
    guardar(nuevo);
    if (mia) await quitarDelServidor(PREFIJO_APP + antes);
  };

  // ---------- con los nombres de siempre ----------
  const administrador = {
    getSubscription: async () => (codigo ? suscripcion(codigo) : null),
    permissionState: async () => (permiso === "default" ? "prompt" : permiso),
    subscribe: async () => {
      if (permiso === "granted") await crearCanal();
      const nuevo = permiso === "granted" ? await registrarse() : null;
      if (!nuevo) throw new Error("Este teléfono no pudo registrarse para recibir avisos");
      guardar(nuevo);
      return suscripcion(nuevo);
    },
  };
  const Aviso = {
    get permission() {
      return permiso;
    },
    requestPermission: async () => (permiso = permisoDe(await nativo<{ receive: string }>("requestPermissions"))),
  };
  Object.defineProperty(window, "Notification", { value: Aviso, configurable: true, writable: true });
  Object.defineProperty(window, "PushManager", { value: administrador, configurable: true, writable: true });
  Object.defineProperty(ServiceWorkerRegistration.prototype, "pushManager", { get: () => administrador, configurable: true });

  // ---------- lo que llega ----------
  oir("pushNotificationActionPerformed", (d) => {
    const ruta = rutaDe(d?.notification?.data);
    if (ruta) ir(ruta);
  });
  oir("pushNotificationReceived", (n) => {
    if (n?.title || n?.body) mostrar({ titulo: n.title ?? "", texto: n.body ?? "", ruta: rutaDe(n.data) });
  });

  // la persona puede cambiar el permiso en los ajustes del teléfono y volver
  const mirarPermiso = async () => {
    permiso = permisoDe(await nativo<{ receive: string }>("checkPermissions").catch(() => null));
  };
  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && void mirarPermiso());
  await mirarPermiso();

  if (codigo && permiso === "granted")
    void registrarse().then((nuevo) => {
      void crearCanal(); // por si cambió de lengua
      if (nuevo && codigo && nuevo !== codigo) return cambiar(codigo, nuevo);
    });
}
