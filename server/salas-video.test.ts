// Las salas de video: cuándo se dice que el servicio gratis no responde, qué enlaces sirven y qué recibe cada quien.
// Con una base y un servicio de mentira: ni la base de verdad ni Jitsi se tocan.
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import test, { after, before, beforeEach } from "node:test";
import { inspect } from "node:util";
import { DrizzleQueryError } from "drizzle-orm";
import express, { type NextFunction, type Request, type Response } from "express";
import { ENLACE_NO_SIRVE, LARGO_ENLACE, SALA_CERRADA, enlaceDeReunion } from "@shared/salas-video";
import { crearVigilante, registerSalasDeVideoRoutes } from "./salas-video";
import { storage } from "./storage";

// ---- ¿contesta el servicio?
/** Un servicio que contesta, en orden, lo que se le diga (null: no contesta), y un reloj que se adelanta a mano. */
function servicio(...respuestas: (number | null)[]) {
  let pedidos = 0, reloj = 0;
  const responde = crearVigilante(async () => {
    const estado = respuestas[Math.min(pedidos++, respuestas.length - 1)];
    if (estado === null) throw new Error("no contesta");
    return estado;
  }, 0, () => reloj);
  return { responde, pedidos: () => pedidos, pasan: (segundos: number) => { reloj += segundos * 1000; } };
}

test("si el servicio contesta bien, o con algo que no es una caída, la sala funciona y basta un pedido", async () => {
  for (const estado of [200, 302, 403, 404, 429, 500, 503]) {
    const s = servicio(estado);
    assert.equal(await s.responde(), true, String(estado));
    assert.equal(s.pedidos(), 1, String(estado));
  }
});

test("está caído si contesta 502, 504 o 52x, o si no contesta; y se confirma con un segundo intento", async () => {
  for (const falla of [502, 504, 520, 522, 529, null]) {
    const caido = servicio(falla);
    assert.equal(await caido.responde(), false, String(falla));
    assert.equal(caido.pedidos(), 2, String(falla));
    assert.equal(await servicio(falla, 200).responde(), true, `${falla} y enseguida 200: un tropiezo`);
  }
});

test("entre los dos intentos pasa un rato: un tropiezo de un momento no es una caída", async () => {
  const pedidos: number[] = [];
  const responde = crearVigilante(async () => (pedidos.push(performance.now()) === 1 ? 502 : 200), 60);
  assert.equal(await responde(), true);
  assert.ok(pedidos[1] - pedidos[0] > 50, `${pedidos[1] - pedidos[0]} ms`);
});

test("la respuesta se recuerda dos minutos, y quienes preguntan a la vez comparten el pedido", async () => {
  const s = servicio(502, 502, 200);
  assert.deepEqual(await Promise.all([s.responde(), s.responde(), s.responde()]), [false, false, false]);
  s.pasan(119);
  assert.equal(await s.responde(), false);
  assert.equal(s.pedidos(), 2);
  s.pasan(1);
  assert.equal(await s.responde(), true, "ya volvió");
  assert.equal(s.pedidos(), 3);
});

// ---- el enlace
test("el enlace: solo https, sin usuario ni clave, de 500 letras como mucho; y se toma de la invitación entera", () => {
  assert.equal(enlaceDeReunion("  https://meet.google.com/abc-defg-hij "), "https://meet.google.com/abc-defg-hij");
  assert.equal(enlaceDeReunion("zoom.us/j/123"), "https://zoom.us/j/123");
  assert.equal(enlaceDeReunion("\u200ehttps://meet.google.com/abc-defg-hij\u200b"), "https://meet.google.com/abc-defg-hij", "con letras invisibles pegadas al copiar");
  assert.equal(enlaceDeReunion("Unirse a la reunión Zoom\nhttps://us05web.zoom.us/j/123?pwd=a.1\n\nID de reunión: 123"), "https://us05web.zoom.us/j/123?pwd=a.1");
  assert.equal(enlaceDeReunion("¿Necesita ayuda?<https://aka.ms/JoinTeamsMeeting?omkt=es-ES>\nUnirse ahora<https://teams.microsoft.com/l/meetup-join/19%3a1/0?c=%7b%7d>\nId. de reunión: 123"), "https://teams.microsoft.com/l/meetup-join/19%3a1/0?c=%7b%7d");
  const largo = "https://ejemplo.test/".padEnd(LARGO_ENLACE, "a");
  assert.equal(enlaceDeReunion(largo), largo);
  const malos = [`${largo}a`, "http://zoom.us/j/1", "https://ana:abc@zoom.us/j/1", "https://ana@zoom.us/j/1", "javascript:alert(1)", "data:text/html,hola", "https://", "hola", "", null, undefined, 5, {}, ["https://zoom.us/j/1"]];
  for (const malo of malos) assert.equal(enlaceDeReunion(malo), null, inspect(malo));
});

// ---- la web de mentira: quién pide va en una cabecera
const CUENTAS: Record<string, { id: number; role: string; displayName: string }> = {
  miembro: { id: 5, role: "miembro", displayName: "Ana" },
  otro: { id: 6, role: "miembro", displayName: "Beto" },
  dirige: { id: 2, role: "obrero", displayName: "Marta" },
  "otro-maestro": { id: 3, role: "obrero", displayName: "Elías" },
};
const guardado = new Map<string, string>();
const avisos: any[] = [], sesiones: any[] = [], errores: unknown[] = [];
let noGuarda = false;
Object.assign(storage, {
  getSiteContent: async (clave: string) => (guardado.has(clave) ? { content: guardado.get(clave) } : undefined),
  upsertSiteContent: async (clave: string, { content }: { content: string }) => {
    if (noGuarda) throw new DrizzleQueryError("update site_content", [content], new Error("se cortó la conexión"));
    guardado.set(clave, content);
  },
  getCourse: async (id: number) => (id === 7 ? { id, title: "Romanos", teacherId: CUENTAS.dirige.id } : undefined),
  listEnrollmentsByCourse: async () => [{ userId: 5, status: "aprobado" }, { userId: 6, status: "solicitado" }],
  createNotification: async (aviso: unknown) => void avisos.push(aviso),
  createNotificationForAll: async (aviso: unknown) => void avisos.push(aviso),
  createLiveEventSession: async (sesion: unknown) => void sesiones.push(sesion),
  getActiveLiveSession: async () => undefined,
});
const app = express();
app.use(express.json());
app.use((req, _res, sigue) => {
  const quien = CUENTAS[req.get("x-cuenta") ?? ""];
  Object.assign(req, { user: quien, isAuthenticated: () => !!quien });
  sigue();
});
registerSalasDeVideoRoutes(app, {
  isTeacherOrAdmin: (req) => req.user!.role === "obrero",
  canManageCourse: (req, curso) => curso.teacherId === req.user!.id,
  canAccessCourseContent: async (req) => [2, 5].includes(req.user!.id),
});
app.use((err: unknown, _req: Request, res: Response, _sigue: NextFunction) => {
  errores.push(err);
  res.status(500).json({});
});

const deVerdad = globalThis.fetch;
const afuera: { url: string; opciones: RequestInit }[] = [];
let base = "";
const servidor = app.listen(0, "127.0.0.1");
before(async () => {
  await new Promise<void>((r) => (servidor.listening ? r() : servidor.once("listening", () => r())));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
  globalThis.fetch = (async (url: unknown, opciones: RequestInit) => {
    afuera.push({ url: String(url), opciones });
    return new Response(null, { status: 502 });
  }) as typeof fetch;
});
after(() => {
  globalThis.fetch = deVerdad;
  servidor.close();
});
beforeEach(() => {
  guardado.clear();
  for (const lista of [avisos, sesiones, errores, afuera]) lista.length = 0;
  noGuarda = false;
});
async function pedir(cuenta: string, metodo: string, ruta: string, cuerpo?: unknown): Promise<[number, any]> {
  const r = await deVerdad(base + ruta, { method: metodo, headers: { "x-cuenta": cuenta, "content-type": "application/json" }, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
  return [r.status, r.headers.get("content-type")?.includes("json") ? await r.json() : null];
}
const SALA = "/api/live-room/prayer/main", CLASE = "/api/courses/7/live-classroom";
const ZOOM = "https://us05web.zoom.us/j/123?pwd=a.1", MEET = "https://meet.google.com/abc-defg-hij";

test("quien dirige y el miembro reciben por dónde se entra; una visita, solo que la sala está abierta", async () => {
  const [estado, abierta] = await pedir("dirige", "POST", `${SALA}/start`, { title: "Vigilia", enlace: ZOOM });
  assert.equal(estado, 200);
  assert.equal(abierta.enlace, ZOOM);
  assert.match(abierta.roomName, /^smartedu-oracion-vigilia-main-\d+$/, "la de la página queda lista por si hay que volver a ella");
  for (const cuenta of ["dirige", "miembro"]) assert.deepEqual(await pedir(cuenta, "GET", SALA), [200, abierta], cuenta);
  const [, visita] = await pedir("", "GET", SALA);
  assert.deepEqual(visita, { isLive: true, roomName: "", startedBy: 2, startedByName: "Marta", startedAt: abierta.startedAt, title: "Vigilia" });
  assert.equal(JSON.stringify([avisos, sesiones]).includes("zoom"), false, "el enlace no va en el aviso ni en el registro de asistencia");
});

test("el enlace se cambia con la sala abierta, sin volver a avisar; sin enlace, vuelve la de la página", async () => {
  const [, antes] = await pedir("dirige", "POST", `${SALA}/start`, {});
  assert.equal("enlace" in antes, false);
  assert.equal(avisos.length, 1);
  assert.deepEqual(await pedir("otro-maestro", "PATCH", `${SALA}/enlace`, { enlace: `Entra aquí: ${MEET}` }), [200, { ...antes, enlace: MEET }]);
  assert.deepEqual(await pedir("miembro", "GET", SALA), [200, { ...antes, enlace: MEET }]);
  assert.deepEqual(await pedir("dirige", "PATCH", `${SALA}/enlace`, { enlace: null }), [200, antes]);
  assert.deepEqual(await pedir("miembro", "GET", SALA), [200, antes]);
  assert.equal(avisos.length, 1, "nadie recibe otro aviso");
  assert.equal(sesiones.length, 1);
});

test("si dos personas la abren a la vez vale la primera: la otra no la pisa ni vuelve a avisar", async () => {
  for (const [ruta, otra] of [[SALA, "otro-maestro"], [CLASE, "dirige"]]) {
    const [, abierta] = await pedir("dirige", "POST", `${ruta}/start`, { enlace: ZOOM });
    const avisados = avisos.length;
    assert.deepEqual(await pedir(otra, "POST", `${ruta}/start`, { enlace: MEET }), [409, { message: "Esa sala ya está abierta." }]);
    assert.deepEqual(await pedir("miembro", "GET", ruta), [200, abierta]);
    assert.equal(avisos.length, avisados);
    await pedir("dirige", "POST", `${ruta}/stop`);
    assert.equal((await pedir(otra, "POST", `${ruta}/start`, { enlace: MEET }))[0], 200, "ya cerrada, se abre otra vez");
  }
});

test("el enlace solo lo pone quien puede abrir la sala, y uno que no sirve no abre ni cambia nada", async () => {
  assert.equal((await pedir("", "POST", `${SALA}/start`, { enlace: ZOOM }))[0], 401);
  assert.equal((await pedir("miembro", "POST", `${SALA}/start`, { enlace: ZOOM }))[0], 403);
  assert.deepEqual(await pedir("dirige", "POST", `${SALA}/start`, { enlace: "http://zoom.us/j/1" }), [400, { message: ENLACE_NO_SIRVE }]);
  assert.equal(guardado.size + avisos.length + sesiones.length, 0);
  assert.equal((await pedir("dirige", "PATCH", `${SALA}/enlace`, { enlace: ZOOM }))[0], 409, "ya no está abierta");

  const [, abierta] = await pedir("dirige", "POST", `${SALA}/start`, { enlace: ZOOM });
  assert.equal((await pedir("", "PATCH", `${SALA}/enlace`, { enlace: MEET }))[0], 401);
  assert.equal((await pedir("miembro", "PATCH", `${SALA}/enlace`, { enlace: MEET }))[0], 403);
  assert.equal((await pedir("dirige", "PATCH", `${SALA}/enlace`, { enlace: "javascript:alert(1)" }))[0], 400);
  assert.equal((await pedir("dirige", "PATCH", "/api/live-room/constructor/main/enlace", { enlace: MEET }))[0], 400);
  assert.deepEqual(await pedir("miembro", "GET", SALA), [200, abierta]);
});

test("una sala abierta antes de este cambio sigue igual, y se le puede poner un enlace", async () => {
  const vieja = { isLive: true, roomName: "smartedu-oracion-vigilia-main-1", startedBy: 2, startedByName: "Marta", startedAt: "2026-12-31T20:00:00.000Z", title: "Vigilia" };
  guardado.set("live_room_prayer_main", JSON.stringify(vieja));
  assert.deepEqual(await pedir("miembro", "GET", SALA), [200, vieja]);
  assert.deepEqual(await pedir("dirige", "PATCH", `${SALA}/enlace`, { enlace: ZOOM }), [200, { ...vieja, enlace: ZOOM }]);
  assert.deepEqual(await pedir("dirige", "POST", `${SALA}/stop`), [200, SALA_CERRADA]);
  assert.deepEqual(await pedir("miembro", "GET", SALA), [200, SALA_CERRADA]);
});

test("la clase del aula: por dónde se entra, solo para quien está en el curso; el enlace, solo su maestro", async () => {
  const [, abierta] = await pedir("dirige", "POST", `${CLASE}/start`, { enlace: ZOOM });
  assert.equal(abierta.title, "Clase en Vivo - Romanos");
  assert.deepEqual(avisos.map((a) => a.userId), [5], "a quien estudia en el curso");
  assert.deepEqual(await pedir("miembro", "GET", CLASE), [200, abierta]);
  const { enlace: _enlace, ...sinEnlace } = abierta;
  assert.deepEqual(await pedir("otro", "GET", CLASE), [200, { ...sinEnlace, roomName: "" }]);
  assert.equal((await pedir("", "GET", CLASE))[0], 401);

  for (const [cuenta, estado] of [["", 401], ["miembro", 403], ["otro-maestro", 403]] as const) assert.equal((await pedir(cuenta, "PATCH", `${CLASE}/enlace`, { enlace: MEET }))[0], estado, cuenta);
  assert.equal((await pedir("dirige", "PATCH", "/api/courses/8/live-classroom/enlace", { enlace: MEET }))[0], 404);
  assert.deepEqual(await pedir("dirige", "PATCH", `${CLASE}/enlace`, { enlace: MEET }), [200, { ...sinEnlace, enlace: MEET }]);
  assert.deepEqual(await pedir("dirige", "PATCH", `${CLASE}/enlace`, { enlace: null }), [200, sinEnlace]);
  assert.equal(avisos.length, 1, "nadie recibe otro aviso");
  assert.deepEqual(await pedir("dirige", "POST", `${CLASE}/stop`), [200, SALA_CERRADA]);
});

test("una visita no hace que el servidor salga a preguntar; con la cuenta pregunta por una sala que no es de nadie", async () => {
  await pedir("dirige", "POST", `${SALA}/start`, { title: "Vigilia" });
  assert.equal((await pedir("", "GET", "/api/live-room/servicio"))[0], 401);
  await pedir("", "GET", SALA);
  await pedir("miembro", "GET", SALA);
  assert.equal(afuera.length, 0);
  assert.deepEqual(await pedir("miembro", "GET", "/api/live-room/servicio"), [200, { responde: false }]);
  assert.deepEqual(await pedir("dirige", "GET", "/api/live-room/servicio"), [200, { responde: false }]);
  assert.deepEqual(afuera.map((x) => x.url), Array(2).fill("https://meet.jit.si/prueba-de-conexion"));
  assert.ok(afuera.every((x) => x.opciones.redirect === "manual" && x.opciones.signal));
});

test("si la base no guarda, el error que va al registro del servidor no lleva el enlace", async () => {
  noGuarda = true;
  assert.equal((await pedir("dirige", "POST", `${SALA}/start`, { enlace: ZOOM }))[0], 500);
  assert.match(inspect(errores), /se cortó la conexión/);
  assert.doesNotMatch(inspect(errores, { depth: 9 }), /zoom/);
});
