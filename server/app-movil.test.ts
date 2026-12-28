// La aplicación en el servidor: adónde lleva /descargar, quién se anota para probarla, quién puede agregarlos y cómo se
// entera la web de que Google ya la publicó. Con una base de mentira: ni la de verdad ni Google Play se tocan.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import test, { after, before, beforeEach, mock } from "node:test";
import express from "express";
import { ENLACE_TIENDA, PAQUETE_APP, yaPuedeInstalarla, type AppDelPanel, type EstadoApp, type MiPrueba } from "@shared/app-movil";
import { CLAVE_APP, CLAVE_PRUEBA_ABIERTA, registerAppMovilRoutes } from "./app-movil";
import { pool } from "./db";
import { renderPageHtml } from "./seo";

// ---- la base de mentira: el estado y quienes se anotaron
let estado: { content: string; quien: string | null } | null;
let abierta: { content: string; quien: string | null } | null = null;
let probadores: { user_id: number; correo: string; agregado_at: Date | null }[];
let enGoogle: number; // lo que responde la página de Google Play
let preguntas: number;
const avisos: string[][] = [];
const fila = (id: number) => probadores.find((p) => p.user_id === id);
(pool as { query: unknown }).query = async (sql: string, params: any[] = []) => {
  const responder = (rows: unknown[]) => ({ rows, rowCount: rows.length });
  if (/^INSERT INTO site_content/.test(sql.trim())) {
    const puesto = { content: params[1], quien: params[2] == null ? null : "Luis" };
    if (params[0] === CLAVE_PRUEBA_ABIERTA) abierta = puesto;
    else {
      assert.equal(params[0], CLAVE_APP);
      estado = puesto;
    }
    return responder([]);
  }
  if (/^SELECT content, /.test(sql)) return responder(abierta ? [{ ...abierta, seg: 1_790_000_100 }] : []);
  if (/SELECT content FROM site_content/.test(sql)) return responder(estado ? [estado] : []);
  if (/FROM site_content s LEFT JOIN/.test(sql)) return responder([...(estado ? [{ llave: CLAVE_APP, seg: 1_790_000_000, ...estado }] : []), ...(abierta ? [{ llave: CLAVE_PRUEBA_ABIERTA, seg: 1_790_000_100, ...abierta }] : [])]);
  if (/^INSERT INTO app_probadores/.test(sql.trim())) {
    const [user_id, correo] = params;
    const antes = fila(user_id);
    if (!antes) probadores.push({ user_id, correo, agregado_at: null });
    else Object.assign(antes, { correo, agregado_at: antes.correo === correo ? antes.agregado_at : null });
    return responder([fila(user_id)!]);
  }
  if (/^DELETE FROM app_probadores/.test(sql.trim())) {
    const quien = fila(params[0]);
    probadores = probadores.filter((p) => p !== quien);
    return responder(quien ? [quien] : []);
  }
  if (/^UPDATE app_probadores/.test(sql.trim())) {
    const van = probadores.filter((p) => params[0].includes(p.user_id) && !p.agregado_at);
    for (const p of van) p.agregado_at = new Date();
    return responder(van);
  }
  if (/SELECT correo, agregado_at FROM app_probadores/.test(sql)) return responder(fila(params[0]) ? [fila(params[0])!] : []);
  if (/FROM app_probadores p JOIN users/.test(sql)) return responder(probadores.map((p) => ({ id: p.user_id, nombre: `Persona ${p.user_id}`, avatar_url: null, correo: p.correo, dias: null, anotada: 1_790_000_000, agregada: p.agregado_at ? 1_790_000_100 : null, abierta: null })));
  if (/count\(\*\)::int AS n FROM app_usos/.test(sql)) return responder([{ n: 4 }]);
  throw new Error(`consulta sin prever: ${sql}`);
};

// ---- la web de mentira: quién pide va en una cabecera; Google Play responde lo que diga la prueba
const CUENTAS: Record<string, object> = { miembro: { id: 7, role: "miembro", isActive: true }, otra: { id: 8, role: "maestro_ministerio", isActive: true }, admin: { id: 1, role: "admin", isActive: true }, "por-aprobar": { id: 9, role: "admin", isActive: false, pendienteRevision: true } };
const app = express();
app.use(express.json());
app.use((req, _res, sigue) => {
  const quien = CUENTAS[req.get("x-cuenta") ?? ""];
  Object.assign(req, { user: quien, isAuthenticated: () => !!quien });
  sigue();
});
registerAppMovilRoutes(app, async (...aviso) => void avisos.push(aviso));
const deVerdad = globalThis.fetch;
let base = "";
const servidor = app.listen(0, "127.0.0.1");
before(async () => {
  await new Promise<void>((r) => (servidor.listening ? r() : servidor.once("listening", () => r())));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
  globalThis.fetch = (async (url: any, opciones?: any) => {
    if (!String(url).startsWith("https://play.google.com/")) return deVerdad(url, opciones);
    preguntas++;
    assert.ok(String(url).startsWith(ENLACE_TIENDA));
    if (!enGoogle) throw new Error("sin conexión");
    return new Response(null, { status: enGoogle });
  }) as typeof fetch;
});
after(() => {
  globalThis.fetch = deVerdad;
  servidor.close();
});
const pedir = (ruta: string, cuenta = "", metodo = "GET", cuerpo?: unknown, agente = "prueba") =>
  deVerdad(base + ruta, { method: metodo, redirect: "manual", headers: { "user-agent": agente, ...(cuenta ? { "x-cuenta": cuenta } : {}), ...(cuerpo ? { "content-type": "application/json" } : {}) }, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
/** La Administración la pone como diga Google: así se prueba cada estado por el mismo camino que en la web. */
const ponerla = async (como: EstadoApp) => {
  enGoogle = como === "publicada" ? 200 : 404;
  const r = await pedir("/api/admin/app", "admin", "PUT", { ofrecer: como !== "apagada" });
  assert.deepEqual(await r.json(), { estado: como });
};
beforeEach(async () => {
  estado = null;
  probadores = [];
  preguntas = 0;
  avisos.length = 0;
  await ponerla("prueba");
  await pedir("/api/admin/app/abierta", "admin", "PUT", { si: false });
});

const ANDROID = "Mozilla/5.0 (Linux; Android 15; Pixel 9) Chrome/131.0.0.0 Mobile";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) Safari/604.1";

test("/descargar lleva a Google Play solo cuando ya está allí y desde un Android; dentro de la aplicación, a su página", async () => {
  const adonde = async (agente: string) => {
    const r = await pedir("/descargar", "", "GET", undefined, agente);
    assert.equal(r.status, 302, "nunca para siempre: cambia el día que se publique");
    assert.equal(r.headers.get("cache-control"), "no-store");
    return r.headers.get("location");
  };
  assert.equal(await adonde(ANDROID), "/aplicacion");
  await ponerla("publicada");
  assert.equal(await adonde(ANDROID), ENLACE_TIENDA);
  assert.equal(await adonde(IPHONE), "/aplicacion");
  assert.equal(await adonde("Mozilla/5.0 (Windows NT 10.0)"), "/aplicacion");
  assert.equal(await adonde(`${ANDROID} AvivandoApp/1.0`), "/aplicacion", "quien la tiene no va otra vez a la tienda");
  await ponerla("apagada");
  assert.equal(await adonde(ANDROID), "/aplicacion");
});

test("Android encuentra a quién pertenecen los enlaces de la web", async () => {
  const r = await pedir("/.well-known/assetlinks.json");
  assert.match(r.headers.get("content-type")!, /^application\/json/);
  assert.equal((await r.json())[0].target.package_name, PAQUETE_APP);
});

test("anotarse para probarla: con cuenta, con un correo bien escrito y mientras dure la prueba", async () => {
  assert.equal((await pedir("/api/app/mia")).status, 401);
  assert.equal((await pedir("/api/app/mia", "", "PUT", { correo: "a@gmail.com" })).status, 401);
  assert.deepEqual(await (await pedir("/api/app/mia", "miembro")).json(), { correo: null, agregada: false, abierta: false });
  for (const correo of ["ana", "", "a@gmail.com,b@gmail.com"]) assert.equal((await pedir("/api/app/mia", "miembro", "PUT", { correo })).status, 400, correo);
  assert.equal(probadores.length + avisos.length, 0);

  assert.deepEqual(await (await pedir("/api/app/mia", "miembro", "PUT", { correo: " Ana@Gmail.com" })).json(), { correo: "ana@gmail.com", agregada: false, abierta: false });
  assert.deepEqual([avisos.length, avisos[0][0], avisos[0][3]], [1, "app_prueba", "/admin?tab=app"], "la Administración se entera");

  await ponerla("publicada");
  assert.equal((await pedir("/api/app/mia", "otra", "PUT", { correo: "otra@gmail.com" })).status, 409);
});

test("con otro correo hay que agregarla otra vez; con el mismo, no", async () => {
  await pedir("/api/app/mia", "miembro", "PUT", { correo: "ana@gmail.com" });
  await pedir("/api/admin/app/agregados", "admin", "POST", { ids: [7] });
  assert.deepEqual(await (await pedir("/api/app/mia", "miembro", "PUT", { correo: "ana@gmail.com" })).json(), { correo: "ana@gmail.com", agregada: true, abierta: false });
  assert.equal(avisos.length, 1, "nada nuevo que hacer: no se avisa");
  assert.deepEqual(await (await pedir("/api/app/mia", "miembro", "PUT", { correo: "ana2@gmail.com" })).json(), { correo: "ana2@gmail.com", agregada: false, abierta: false });
  assert.equal(avisos.length, 2);
});

test("aunque esté en la lista, nadie la puede instalar hasta que Google apruebe la prueba", async () => {
  await pedir("/api/app/mia", "miembro", "PUT", { correo: "ana@gmail.com" });
  await pedir("/api/admin/app/agregados", "admin", "POST", { ids: [7] });
  const puede = async () => yaPuedeInstalarla((await (await pedir("/api/app/mia", "miembro")).json()) as MiPrueba);
  const marca = async () => ((await (await pedir("/api/admin/app", "admin")).json()) as AppDelPanel).abierta;
  assert.deepEqual([await puede(), await marca()], [false, null]);
  assert.deepEqual(await (await pedir("/api/admin/app/abierta", "admin", "PUT", { si: true })).json(), { abierta: true });
  assert.deepEqual([await puede(), (await marca())?.quien], [true, "Luis"]);
  await pedir("/api/app/mia", "miembro", "DELETE");
  assert.equal(await puede(), false, "abierta, pero ya no está en la lista");
  await pedir("/api/admin/app/abierta", "admin", "PUT", { si: false });
  assert.equal(await marca(), null, "se marcó por error: se puede deshacer");
});

test("quien se sale: la Administración lo sabe solo si ya estaba en la lista de Google Play", async () => {
  await pedir("/api/app/mia", "miembro", "PUT", { correo: "ana@gmail.com" });
  await pedir("/api/app/mia", "miembro", "DELETE");
  assert.deepEqual([probadores.length, avisos.length], [0, 1]);
  await pedir("/api/app/mia", "miembro", "PUT", { correo: "ana@gmail.com" });
  await pedir("/api/admin/app/agregados", "admin", "POST", { ids: [7] });
  await pedir("/api/app/mia", "miembro", "DELETE");
  assert.equal(avisos.length, 3);
  assert.match(avisos[2][2], /ana@gmail\.com/);
});

test("el panel de la aplicación es solo de la Administración", async () => {
  const rutas: [string, string, unknown?][] = [["GET", "/api/admin/app"], ["PUT", "/api/admin/app", { ofrecer: false }], ["PUT", "/api/admin/app/abierta", { si: true }], ["POST", "/api/admin/app/agregados", { ids: [7] }], ["DELETE", "/api/admin/app/probadores/7"]];
  probadores = [{ user_id: 7, correo: "ana@gmail.com", agregado_at: null }];
  for (const [metodo, ruta, cuerpo] of rutas) for (const cuenta of ["", "miembro", "otra", "por-aprobar"]) assert.equal((await pedir(ruta, cuenta, metodo, cuerpo)).status, 403, `${metodo} ${ruta} · ${cuenta || "sin cuenta"}`);
  assert.deepEqual([probadores[0].agregado_at, estado?.content, abierta?.content], [null, "prueba", "no"], "no cambió nada");

  assert.deepEqual(await (await pedir("/api/admin/app/agregados", "admin", "POST", { ids: [7, "7", 99, -1, "x"] })).json(), { ids: [7] }, "solo a quienes les faltaba");
  assert.deepEqual(await (await pedir("/api/admin/app/agregados", "admin", "POST", { ids: [7] })).json(), { ids: [] }, "dos toques no son dos avisos");
  assert.equal((await pedir("/api/admin/app/agregados", "admin", "POST", { ids: [] })).status, 400);
  assert.equal((await pedir("/api/admin/app/probadores/7", "admin", "DELETE")).status, 200);
  assert.equal(probadores.length, 0);
});

test("con las visitas, una vez por hora, la web nota sola que Google la publicó; nadie espera por eso", async (t) => {
  const descargar = async () => (await pedir("/descargar", "", "GET", undefined, ANDROID)).headers.get("location");
  const antes = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  t.after(() => { process.env.NODE_ENV = antes; mock.timers.reset(); });
  mock.timers.enable({ apis: ["Date"], now: Date.now() + 30 * 60_000 });
  enGoogle = 200;
  preguntas = 0;
  assert.equal(await descargar(), "/aplicacion");
  assert.equal(preguntas, 0, "hace media hora que se miró: todavía no");
  mock.timers.setTime(Date.now() + 31 * 60_000);
  assert.equal(await descargar(), "/aplicacion", "a esta visita no se le hace esperar a Google");
  await new Promise((r) => setTimeout(r, 30));
  assert.deepEqual([preguntas, estado?.content, estado?.quien], [1, "publicada", null]);
  assert.equal(await descargar(), ENLACE_TIENDA);
});

test("el panel también lo nota, y no pregunta a Google cada vez que se abre", async () => {
  probadores = [{ user_id: 7, correo: "ana@gmail.com", agregado_at: null }];
  preguntas = 0;
  const panel = async () => (await (await pedir("/api/admin/app", "admin")).json()) as AppDelPanel;
  const antes = await panel();
  assert.deepEqual([antes.estado, antes.enLaTienda, antes.laUsan, antes.probadores.length, antes.probadores[0].dias], ["prueba", false, 4, 1, 0]);
  await panel();
  assert.equal(preguntas, 0, "la respuesta de hace un momento sirve");

  // al mirar otra vez, Google ya la muestra (aquí lo provoca la Administración con el interruptor)
  await ponerla("publicada");
  const despues = await panel();
  assert.deepEqual([despues.estado, despues.enLaTienda], ["publicada", true]);

  // sin conexión con Google no se inventa nada: sigue como en prueba
  enGoogle = 0;
  const r = await pedir("/api/admin/app", "admin", "PUT", { ofrecer: true });
  assert.deepEqual(await r.json(), { estado: "prueba" });
});

test("al compartir la página de la aplicación sale su portada, y en las demás la de siempre", () => {
  const html = readFileSync(new URL("../client/index.html", import.meta.url), "utf8");
  const imagen = (ruta: string) => renderPageHtml(html, ruta).match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  assert.match(imagen("/aplicacion")!, /^https:\/\/[^/]+\/app\/portada-es\.jpg$/);
  assert.ok(existsSync("client/public/app/portada-es.jpg"));
  assert.equal(imagen("/contacto"), imagen("/"));
});

test("nada corre de fondo ni se guarda quién visita sin cuenta", () => {
  const fuente = readFileSync(new URL("./app-movil.ts", import.meta.url), "utf8");
  assert.doesNotMatch(fuente, /setInterval|setTimeout|node-cron|schedule\(/);
  assert.match(readFileSync(new URL("./visitas.ts", import.meta.url), "utf8"), /const agente = req\.get\("user-agent"\);[^]*if \(quien && esLaAplicacion\(agente\)\) await anotarUsoDeLaApp\(quien\.id\)/);
});
