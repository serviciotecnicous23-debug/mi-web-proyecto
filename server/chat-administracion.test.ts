// La Administración le escribe a cualquiera (1-ene-2027, pedido de Luis; docs/mensajes-de-la-administracion.md): la persona se
// entera por la campana y puede contestarle aunque su cuenta esté en revisión, pero a nadie más. Con una base de mentira.
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import test, { after, before, beforeEach } from "node:test";
import express from "express";
import { registerChatRoutes, SIN_LEER } from "./chat";
import { cuentaEfectiva, limiteEnRevision } from "./cuenta-en-revision";
import { pool } from "./db";
import { storage } from "./storage";

type Cuenta = { id: number; username: string; displayName: string; role: string; isActive: boolean; pendienteRevision: boolean; email: string | null };
const cuenta = (id: number, displayName: string, role: string, pendienteRevision = false): Cuenta => ({ id, username: displayName.toLowerCase(), displayName, role, isActive: true, pendienteRevision, email: null });
const CUENTAS: Record<number, Cuenta> = {
  1: cuenta(1, "Marta", "admin"),
  // pidió ser de la Administración y nadie la ha aprobado: no lo es
  2: cuenta(2, "Dino", "director", true),
  5: cuenta(5, "Ana", "miembro"),
  6: cuenta(6, "Beto", "miembro", true),
};

type Mensaje = { id: number; sender_id: number; receiver_id: number; content: string; is_read: boolean; viejo?: boolean };
type Campana = { userId: number; type: string; title: string; content: string; link: string; leida?: boolean };
const mensajes: Mensaje[] = [];
const campanas: Campana[] = [];
const bloqueos: [number, number][] = [];
/** Solo las consultas que hacen estas rutas. */
async function consulta(texto: string, v: any[] = []): Promise<{ rows: any[]; rowCount?: number }> {
  const t = texto.replace(/\s+/g, " ").trim();
  if (t.startsWith("SELECT blocker_id FROM user_blocks")) return { rows: bloqueos.filter(([a, b]) => (a === v[0] && b === v[1]) || (a === v[1] && b === v[0])).map(([a]) => ({ blocker_id: a })) };
  if (t.startsWith("SELECT 1 FROM direct_messages WHERE sender_id = $1 AND receiver_id = $2 LIMIT 1")) return { rows: mensajes.filter((m) => m.sender_id === v[0] && m.receiver_id === v[1]).slice(0, 1) };
  if (t.startsWith("SELECT count(*)::int AS n, count(*) FILTER (WHERE created_at")) {
    const sin = mensajes.filter((m) => m.sender_id === v[0] && m.receiver_id === v[1] && !m.is_read);
    return { rows: [{ n: sin.length, recientes: sin.filter((m) => !m.viejo).length }] };
  }
  if (t.startsWith("SELECT 1 FROM notifications WHERE user_id = $1")) return { rows: campanas.filter((c) => c.userId === v[0] && c.type === v[1] && c.link.startsWith(String(v[2]).slice(0, -1)) && !c.leida) };
  if (t.startsWith("INSERT INTO direct_messages")) {
    const id = mensajes.length + 1;
    mensajes.push({ id, sender_id: v[0], receiver_id: v[1], content: v[2], is_read: false });
    return { rows: [{ id }] };
  }
  if (t.startsWith("SELECT 1 FROM direct_messages WHERE id = $1 AND NOT is_read")) return { rows: mensajes.filter((m) => m.id === v[0] && !m.is_read) };
  if (t.startsWith("UPDATE direct_messages SET delivered_at") || t.startsWith("SELECT DISTINCT")) return { rows: [] };
  if (t.startsWith("SELECT (SELECT count(*)::int FROM notifications")) return { rows: [{ n: campanas.filter((c) => c.userId === v[0] && !c.leida && c.type !== v[1]).length + mensajes.filter((m) => m.receiver_id === v[0] && !m.is_read).length }] };
  // lo que se ve antes de escribirle
  if (t.startsWith("SELECT count(*)::int AS n, count(*) FILTER")) return { rows: [{ n: v[0] === 5 ? 2 : 0, app: v[0] === 5 ? 1 : 0 }] };
  if (t.startsWith("SELECT sender_id, kind, content")) return { rows: mensajes.filter((m) => [m.sender_id, m.receiver_id].sort().join() === [v[0], v[1]].sort().join()).slice(-1).map((m) => ({ ...m, kind: "text", created_at: "2027-01-02T00:00:00Z" })) };
  if (t.startsWith("SELECT count(*)::int AS n FROM direct_messages WHERE sender_id = $2 AND receiver_id = $1")) return { rows: [{ n: mensajes.filter((m) => m.sender_id === v[1] && m.receiver_id === v[0] && !m.is_read).length }] };
  if (t.includes("WHERE m.id = $1")) return { rows: mensajes.filter((m) => m.id === v[0]) };
  if (t.startsWith("UPDATE direct_messages SET is_read = true")) {
    const suyos = mensajes.filter((m) => m.receiver_id === v[0] && m.sender_id === v[1] && !m.is_read);
    for (const m of suyos) m.is_read = true;
    return { rows: suyos.map((m) => ({ id: m.id, read_at: "2027-01-02T00:00:00Z" })) };
  }
  if (t.startsWith("UPDATE notifications SET is_read = true")) {
    for (const c of campanas) if (c.userId === v[0] && c.type === v[1] && c.link.startsWith(String(v[2]).slice(0, -1))) c.leida = true;
    return { rows: [] };
  }
  throw new Error(`consulta sin preparar: ${t.slice(0, 120)}`);
}

const app = express();
app.use(express.json());
app.use((req, _res, sigue) => {
  const quien = CUENTAS[Number(req.get("x-cuenta"))];
  Object.assign(req, { user: quien && cuentaEfectiva(quien), isAuthenticated: () => !!quien });
  sigue();
});
app.use(limiteEnRevision);
registerChatRoutes(app);

const consultaDeVerdad = pool.query;
const servidor = app.listen(0, "127.0.0.1");
let base = "";
before(async () => {
  await new Promise<void>((r) => (servidor.listening ? r() : servidor.once("listening", () => r())));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
  Object.assign(pool, { query: consulta });
  Object.assign(storage, {
    getUser: async (id: number) => CUENTAS[id],
    createNotification: async (c: Campana) => void campanas.push(c),
    getPushSubscriptionsByUser: async () => [],
  });
});
after(() => {
  Object.assign(pool, { query: consultaDeVerdad });
  servidor.close();
});
beforeEach(() => {
  for (const lista of [mensajes, campanas, bloqueos]) lista.length = 0;
});
async function pedir(quien: number, metodo: string, ruta: string, cuerpo?: unknown): Promise<[number, any]> {
  const r = await fetch(base + ruta, { method: metodo, headers: { "x-cuenta": String(quien), "content-type": "application/json" }, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
  const texto = await r.text();
  return [r.status, texto.startsWith("{") || texto.startsWith("[") ? JSON.parse(texto) : texto];
}
const escribe = (de: number, a: number, content = "Hola") => pedir(de, "POST", "/api/messages", { receiverId: a, content });

test("la Administración le escribe a quien quiera, sin ser amigos, y a la persona le sale en la campana", async () => {
  const [estado, mensaje] = await escribe(1, 5, "¿Ya viste la aplicación?");
  assert.equal(estado, 201);
  assert.equal(mensaje.content, "¿Ya viste la aplicación?");
  assert.deepEqual(campanas, [{ userId: 5, type: "mensaje_administracion", title: "Mensaje de la Administración", content: "Marta te escribió. Toca aquí para leerlo y contestar.", link: "/mensajes?to=1&m=1" }]);
  await escribe(1, 5, "Te dejo el enlace");
  assert.equal(campanas.length, 1, "una por tanda: no una por cada mensaje sin leer");
});

test("si quedó algo sin leer de antes de que hubiera campana, también le sale", async () => {
  mensajes.push({ id: 1, sender_id: 1, receiver_id: 5, content: "De hace un mes", is_read: false, viejo: true });
  await escribe(1, 5);
  assert.equal(campanas.length, 1);
});

test("al leer la conversación se apaga su campana, y la tanda siguiente vuelve a avisar", async () => {
  await escribe(1, 5);
  assert.equal((await pedir(5, "PATCH", "/api/messages/1/read"))[0], 200);
  assert.equal(campanas[0].leida, true);
  await escribe(1, 5);
  assert.equal(campanas.length, 2);
});

test("entre los demás miembros no cambia nada: sin campana", async () => {
  assert.equal((await escribe(5, 1))[0], 201);
  assert.deepEqual(campanas, []);
});

test("una cuenta en revisión le contesta a la Administración cuando ella le escribió, y a nadie más", async () => {
  const [antes, motivo] = await escribe(6, 1);
  assert.equal(antes, 403, "nadie le ha escrito todavía");
  assert.match(motivo.message, /en revisión/);
  assert.equal((await escribe(1, 6))[0], 201);
  assert.equal((await escribe(6, 1, "Sí, gracias"))[0], 201);
  assert.equal((await escribe(6, 5))[0], 403, "a otro miembro, no");
  await escribe(5, 6);
  assert.equal((await escribe(6, 5))[0], 403, "aunque ese miembro le haya escrito");
  assert.equal((await escribe(6, 99))[0], 403, "ni se le dice si una cuenta existe");
});

test("quien pidió un cargo y no está aprobado no es de la Administración", async () => {
  mensajes.push({ id: 1, sender_id: 2, receiver_id: 6, content: "Hola", is_read: false });
  assert.equal((await escribe(6, 2))[0], 403);
  assert.equal((await escribe(2, 5))[0], 403, "ni puede escribirle a nadie");
});

test("con Mensajes abierto no se le avisa enseguida; si pasa un momento sin leerlo, sí", async () => {
  const antes = SIN_LEER.espera, corte = new AbortController();
  SIN_LEER.espera = 60;
  try {
    const vivo = await fetch(base + "/api/dm/stream", { headers: { "x-cuenta": "5" }, signal: corte.signal });
    assert.equal(vivo.status, 200);
    await escribe(1, 5);
    await pedir(5, "PATCH", "/api/messages/1/read");
    await new Promise((r) => setTimeout(r, 140));
    assert.deepEqual(campanas, [], "lo leyó a tiempo");
    await escribe(1, 5, "¿Sigues ahí?");
    assert.deepEqual(campanas, [], "todavía no");
    await new Promise((r) => setTimeout(r, 140));
    assert.equal(campanas.length, 1, "lo tiene abierto, pero no lo ha leído");
  } finally {
    SIN_LEER.espera = antes;
    corte.abort();
  }
});

test("el número del ícono no cuenta dos veces un mensaje de la Administración", async () => {
  await escribe(1, 5);
  assert.deepEqual(await pedir(5, "GET", "/api/sin-leer"), [200, { total: 1 }]);
  await escribe(6, 5);
  campanas.push({ userId: 5, type: "amistad", title: "", content: "", link: "/amigos" });
  assert.deepEqual((await pedir(5, "GET", "/api/sin-leer"))[1], { total: 2 });
  assert.equal((await pedir(0, "GET", "/api/sin-leer"))[0], 401);
});

test("antes de escribirle, la Administración ve lo último que se dijeron; nadie más puede pedirlo", async () => {
  for (const nadie of [2, 5, 6]) assert.equal((await pedir(nadie, "GET", "/api/admin/mensajes/1"))[0], 403, String(nadie));
  assert.equal((await pedir(1, "GET", "/api/admin/mensajes/99"))[0], 404);
  assert.deepEqual((await pedir(1, "GET", "/api/admin/mensajes/5"))[1].ultimo, null, "todavía no se han escrito");
  await escribe(1, 5, "¿Cómo te ha ido?");
  const mio = (await pedir(1, "GET", "/api/admin/mensajes/5"))[1];
  assert.deepEqual([mio.ultimo, mio.sinLeer], [{ mio: true, texto: "¿Cómo te ha ido?", cuando: "2027-01-02T00:00:00Z", visto: false }, 0]);
  await escribe(5, 1, "Muy bien, gracias");
  const suyo = (await pedir(1, "GET", "/api/admin/mensajes/5"))[1];
  assert.deepEqual([suyo.ultimo.mio, suyo.ultimo.texto, suyo.sinLeer], [false, "Muy bien, gracias", 1]);
});

test("si la persona la bloqueó, el mensaje no llega", async () => {
  bloqueos.push([5, 1]);
  const [estado, motivo] = await escribe(1, 5);
  assert.equal(estado, 403);
  assert.equal(motivo.message, "Ahora no puedes escribirle a esta persona.");
  assert.deepEqual([mensajes.length, campanas.length], [0, 0]);
});
