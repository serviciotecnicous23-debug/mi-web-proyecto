// Los avisos dentro de la aplicación (app-avisos.ts) con un teléfono y un servidor de mentira: lo que usa la web de siempre
// (Notification, PushManager, registration.pushManager) funciona igual. npx tsx --test client/src/lib/app-avisos.test.ts
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";

const global = globalThis as any;
const largo = (n: string) => `${n}:APA91b_${"x".repeat(40)}`;
let caja: Map<string, string>;
let visible: (() => void) | null = null;
class Registro {}
Object.defineProperty(global, "navigator", { value: { userAgent: "AvivandoApp/2 (Android)", maxTouchPoints: 5, serviceWorker: { getRegistration: async () => new Registro() } }, configurable: true });
global.window = global;
global.ServiceWorkerRegistration = Registro;
global.localStorage = { getItem: (k: string) => caja.get(k) ?? null, setItem: (k: string, v: string) => void caja.set(k, v), removeItem: (k: string) => void caja.delete(k) };
global.document = { visibilityState: "visible", addEventListener: (_: string, f: () => void) => (visible = f) };

const { prepararAvisos } = await import("./app-avisos");
const telefono = await import("./avisos-telefono");

/** El servidor: qué dirección es de esta cuenta. */
let delServidor: Set<string>;
let conexion: boolean;
/** El teléfono: el permiso, el código que da Firebase y lo que la página le pidió. */
let aparato: { permiso: string; codigo: string | null; pedidos: string[]; oyentes: Map<string, (d: any) => void>; fue: string[]; mostro: any[] };

beforeEach(() => {
  caja = new Map();
  delServidor = new Set();
  conexion = true;
  aparato = { permiso: "prompt", codigo: largo("uno"), pedidos: [], oyentes: new Map(), fue: [], mostro: [] };
  delete global.Notification;
  delete global.PushManager;
  global.fetch = async (url: string, op?: RequestInit) => {
    if (!conexion) throw new TypeError("sin conexión");
    if (url.startsWith("/api/push/es-mia")) return Response.json({ mia: [...delServidor].some((d) => createHash("sha256").update(d).digest("hex") === url.split("huella=")[1]) });
    const { endpoint } = JSON.parse(String(op!.body));
    if (url === "/api/push/subscribe") return delServidor.add(endpoint), Response.json({});
    return Response.json({ quitada: delServidor.delete(endpoint), cuenta: 7 });
  };
});

const preparar = () =>
  prepararAvisos({
    nativo: async (metodo: string) => {
      aparato.pedidos.push(metodo);
      if (metodo === "requestPermissions") aparato.permiso = "granted";
      if (metodo === "register") queueMicrotask(() => aparato.oyentes.get(aparato.codigo ? "registration" : "registrationError")!({ value: aparato.codigo }));
      return { receive: aparato.permiso } as any;
    },
    oir: (evento, f) => void aparato.oyentes.set(evento, f),
    canal: () => ({ name: "Avisos", description: "" }),
    ir: (ruta) => void aparato.fue.push(ruta),
    mostrar: (a) => void aparato.mostro.push(a),
  });
const vuelta = () => new Promise((r) => setTimeout(r, 20));

test("activar: pide el permiso una vez, toma el código de Firebase y la suscripción se guarda como la de un navegador", async () => {
  assert.equal(telefono.navegadorConAvisos(), false, "sin el complemento, como la 1.0.0");
  await preparar();
  assert.equal(telefono.navegadorConAvisos(), true);
  assert.equal(await telefono.suscripcionDelNavegador(), null);
  assert.equal(global.Notification.permission, "default");
  await assert.rejects(global.PushManager.subscribe(), "sin permiso no hay código");
  assert.equal(await global.Notification.requestPermission(), "granted");
  const s: PushSubscription = await global.PushManager.subscribe();
  assert.equal(s.endpoint, `fcm:${largo("uno")}`);
  assert.equal(await telefono.guardarEnElServidor(s), true);
  assert.equal(await telefono.esDeEstaCuenta((await telefono.suscripcionDelNavegador())!.endpoint), true);
  assert.equal(await telefono.direccionParaSalir(), s.endpoint, "la salida de la cuenta también la encuentra");
  assert.ok(aparato.pedidos.includes("createChannel"));
});

test("apagar: el teléfono se borra de Firebase y la página ya no tiene suscripción", async () => {
  caja.set("avivando:codigo-de-avisos", largo("uno"));
  aparato.permiso = "granted";
  await preparar();
  assert.equal(await (await telefono.suscripcionDelNavegador())!.unsubscribe(), true);
  assert.equal(await telefono.suscripcionDelNavegador(), null);
  assert.ok(aparato.pedidos.includes("unregister"));
  assert.equal(caja.size, 0);
});

test("si Firebase cambia el código, el nuevo pasa a la misma cuenta; sin conexión, queda para la próxima vez", async () => {
  caja.set("avivando:codigo-de-avisos", largo("uno"));
  delServidor.add(`fcm:${largo("uno")}`);
  Object.assign(aparato, { permiso: "granted", codigo: largo("dos") });
  conexion = false;
  await preparar();
  await vuelta();
  assert.equal(caja.get("avivando:codigo-de-avisos"), largo("uno"));
  conexion = true;
  await preparar();
  await vuelta();
  assert.deepEqual([...delServidor], [`fcm:${largo("dos")}`]);
  assert.equal(caja.get("avivando:codigo-de-avisos"), largo("dos"));
  // y si lo cambia con la aplicación abierta, igual
  aparato.oyentes.get("registration")!({ value: largo("tres") });
  await vuelta();
  assert.deepEqual([...delServidor], [`fcm:${largo("tres")}`]);
});

test("un teléfono sin los servicios de Google: activar falla y no queda nada a medias", async () => {
  Object.assign(aparato, { permiso: "granted", codigo: null });
  await preparar();
  await assert.rejects(global.PushManager.subscribe());
  assert.equal(await telefono.suscripcionDelNavegador(), null);
});

test("tocar un aviso abre su página, nunca otra web; con la aplicación abierta se muestra en la página", async () => {
  await preparar();
  const toca = (ruta: unknown) => aparato.oyentes.get("pushNotificationActionPerformed")!({ actionId: "tap", notification: { data: { ruta } } });
  for (const r of ["/mensajes?to=5", "//otra.example.com", "https://otra.example.com", undefined]) toca(r);
  assert.deepEqual(aparato.fue, ["/mensajes?to=5"]);
  aparato.oyentes.get("pushNotificationReceived")!({ title: "Mensaje de Ana", body: "Hola", data: { ruta: "/mensajes?to=5" } });
  assert.deepEqual(aparato.mostro, [{ titulo: "Mensaje de Ana", texto: "Hola", ruta: "/mensajes?to=5" }]);
});

test("si la persona cambia el permiso en los ajustes del teléfono, la página lo sabe al volver", async () => {
  aparato.permiso = "denied";
  await preparar();
  assert.equal(global.Notification.permission, "denied");
  aparato.permiso = "granted";
  visible!();
  await vuelta();
  assert.equal(global.Notification.permission, "granted");
});
