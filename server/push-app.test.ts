// Los avisos a la aplicación de Android (server/push-app.ts) sin red ni cuentas reales: Google es de mentira y se revisa la
// firma, lo que se manda y qué teléfonos se quitan. npx tsx --test server/push-app.test.ts
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { createVerify, generateKeyPairSync } from "node:crypto";
import { esDeLaApp } from "@shared/avisos-app";

const par = generateKeyPairSync("rsa", { modulusLength: 2048, publicKeyEncoding: { type: "spki", format: "pem" }, privateKeyEncoding: { type: "pkcs8", format: "pem" } });
process.env.FCM_CUENTA = Buffer.from(JSON.stringify({ project_id: "proyecto-de-prueba", client_email: "avisos@example.com", private_key: par.privateKey })).toString("base64");
delete process.env.VAPID_PUBLIC_KEY;
delete process.env.VAPID_PRIVATE_KEY;
const push = await import("./push");

const telefono = (n: number) => `fcm:telefono-de-prueba-${n}:APA91b_${"x".repeat(60)}`;
const suscripcion = (n: number) => ({ endpoint: telefono(n), keys: { p256dh: "app", auth: "app" } });
type Pedido = { url: string; permiso: string; cuerpo: any };

function google(t: TestContext, contesta: (token: string, vez: number) => { estado: number; error?: string; mensaje?: string }) {
  const permisos: URLSearchParams[] = [];
  const pedidos: Pedido[] = [];
  t.mock.method(globalThis, "fetch", async (url: string, op: RequestInit) => {
    if (url === "https://oauth2.googleapis.com/token") {
      permisos.push(op.body as URLSearchParams);
      return Response.json({ access_token: `permiso-${permisos.length}`, expires_in: 3600 });
    }
    const cuerpo = JSON.parse(String(op.body));
    pedidos.push({ url, permiso: (op.headers as Record<string, string>).authorization, cuerpo });
    const r = contesta(cuerpo.message.token, pedidos.length);
    return Response.json(r.estado === 200 ? { name: "ok" } : { error: { code: r.estado, message: r.mensaje ?? "", details: [{ errorCode: r.error }] } }, { status: r.estado });
  });
  return { permisos, pedidos };
}

test("un aviso a la aplicación: firmado para Google, con su canal, su página y su vencimiento; el permiso se pide una sola vez", async (t) => {
  const { permisos, pedidos } = google(t, () => ({ estado: 200 }));
  assert.equal(push.isPushConfigured, true, "la aplicación basta para que haya avisos");
  assert.equal(push.webConfigurada, false);
  const subs = [1, 2, 3].map((n) => ({ id: n, subscription: suscripcion(n) }));
  assert.deepEqual(await push.sendPushToMany(subs, { title: "Mensaje de Ana", body: "¡Dios te bendiga!", url: "/mensajes?to=5", tag: "dm-5" }, { ttl: 3600.4 }), []);
  assert.equal(permisos.length, 1);
  const [cabeza, datos, firma] = permisos[0].get("assertion")!.split(".");
  assert.ok(createVerify("RSA-SHA256").update(`${cabeza}.${datos}`).verify(par.publicKey, firma, "base64url"), "la firma es de la cuenta");
  assert.equal(JSON.parse(Buffer.from(datos, "base64url").toString()).scope, "https://www.googleapis.com/auth/firebase.messaging");
  assert.equal(pedidos.length, 3);
  assert.equal(pedidos[0].url, "https://fcm.googleapis.com/v1/projects/proyecto-de-prueba/messages:send");
  assert.equal(pedidos[0].permiso, "Bearer permiso-1");
  assert.deepEqual(pedidos[0].cuerpo.message, {
    token: telefono(1).slice(4),
    notification: { title: "Mensaje de Ana", body: "¡Dios te bendiga!" },
    data: { ruta: "/mensajes?to=5" },
    android: { priority: "HIGH", ttl: "3600s", notification: { channel_id: "avisos", tag: "dm-5" } },
  });
});

test("solo se quitan los teléfonos que ya no tienen la aplicación; un fallo de Google no borra a nadie", async (t) => {
  t.mock.method(console, "error", () => {});
  const que = [{ estado: 404, error: "UNREGISTERED" }, { estado: 403, error: "SENDER_ID_MISMATCH" }, { estado: 400, error: "INVALID_ARGUMENT", mensaje: "The registration token is not a valid FCM registration token" }, { estado: 503, error: "UNAVAILABLE" }, { estado: 404, error: "", mensaje: "El proyecto no existe" }, { estado: 200 }];
  google(t, (token) => que[Number(/prueba-(\d+)/.exec(token)![1]) - 1]);
  assert.deepEqual((await push.sendPushToMany(que.map((_, i) => ({ id: i + 1, subscription: suscripcion(i + 1) })), { title: "Aviso", body: "Para todos" })).sort(), [1, 2, 3]);
});

test("si el permiso caducó antes de tiempo, se pide otro y el aviso sale", async (t) => {
  const { permisos, pedidos } = google(t, (_, vez) => ({ estado: vez === 1 ? 401 : 200 }));
  assert.equal(await push.sendPushToSubscription(suscripcion(1), { title: "Aviso", body: "Hola" }), true);
  assert.equal(pedidos.length, 2);
  assert.equal(permisos.length, 1);
});

test("el aviso solo lleva a páginas de la web", async (t) => {
  const { pedidos } = google(t, () => ({ estado: 200 }));
  for (const url of ["https://otra.example.com/", "//otra.example.com", "/\\otra.example.com", undefined]) await push.sendPushToSubscription(suscripcion(1), { title: "Aviso", body: "Hola", url });
  assert.deepEqual(pedidos.map((p) => p.cuerpo.message.data.ruta), ["/", "/", "/", "/"]);
});

test("un navegador sin sus claves no recibe nada, pero no se borra", async (t) => {
  const { pedidos } = google(t, () => ({ estado: 200 }));
  assert.equal(await push.sendPushToSubscription({ endpoint: "https://push.example.com/x", keys: { p256dh: "a", auth: "b" } }, { title: "Hola", body: "Hola" }), true);
  assert.equal(pedidos.length, 0);
});

test("se reconoce la dirección de un teléfono con la aplicación", () => {
  assert.ok(esDeLaApp(telefono(1)));
  for (const mala of ["fcm:", "fcm:corta", `fcm:${"x".repeat(5000)}`, `fcm:${"x".repeat(30)}/../v1`, "https://push.example.com/x", null, 5]) assert.equal(esDeLaApp(mala), false);
});
