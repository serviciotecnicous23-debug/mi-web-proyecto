// La Cabina de la radio: los oyentes escriben sin cuenta desde la página de la radio y cada uno ve solo lo suyo; la bandeja,
// los guiones y el canal en vivo son de la Administración, y cada guion, de quien lo hizo.
import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import fs from "node:fs";
import type { AddressInfo } from "node:net";
import test, { after, before, beforeEach } from "node:test";
import express from "express";

process.env.DATABASE_URL ??= "postgres://nadie@127.0.0.1:1/nada";
const { cabeOtraNueva, origenPermitido, registrarEscribenos, registrarMensajesDeCabina } = await import("./cabina-mensajes");
const { registrarGuionesDeCabina } = await import("./cabina-guiones");
const { avisarCabina, cerrarCabinaDe, registrarCabinaEnVivo } = await import("./cabina-en-vivo");
const { pool } = await import("./db");

const RADIO = "https://radio.ministerioavivandoelfuego.com", UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36";

/** Las tablas de los mensajes, en la memoria. */
type Fila = Record<string, any>;
let conversaciones: Fila[] = [], mensajes: Fila[] = [], guion: Fila | undefined, consultas: { sql: string; valores: unknown[] }[] = [], quien: Fila | null = null, id = 0;
async function consulta(sql: string, v: any[] = []): Promise<{ rows: Fila[] }> {
  consultas.push({ sql, valores: v });
  const dar = (...rows: (Fila | undefined)[]) => ({ rows: rows.filter(Boolean) as Fila[] });
  if (/INSERT INTO radio_conversaciones/.test(sql)) {
    let c = conversaciones.find((x) => x.huella === v[0]);
    if (!c) conversaciones.push((c = { id: ++id, huella: v[0], bloqueada: false, creada: Date.now() }));
    return dar(Object.assign(c, { nombre: v[1], lugar: v[2] }));
  }
  if (/INSERT INTO radio_mensajes/.test(sql)) {
    const m = { id: ++id, conversacion: v[0], delicado: false, apartado: false, cuando: Date.now(), visto: null, atendido: null, ...(sql.includes("'respuesta'") ? { tipo: "respuesta", texto: v[1], lectura: "no", delEquipo: true } : { tipo: v[1], texto: v[2], lectura: v[3], delicado: v[4], delEquipo: false }) };
    mensajes.push(m);
    return dar(m);
  }
  if (/DELETE FROM radio_conversaciones WHERE huella/.test(sql)) {
    const van = conversaciones.filter((c) => c.huella === v[0]);
    conversaciones = conversaciones.filter((c) => c.huella !== v[0]);
    mensajes = mensajes.filter((m) => !van.some((c) => c.id === m.conversacion));
    return dar(...van);
  }
  if (/UPDATE radio_conversaciones SET bloqueada/.test(sql)) return dar(Object.assign(conversaciones.find((c) => c.id === v[0])!, { bloqueada: v[1] }));
  if (/UPDATE radio_conversaciones/.test(sql)) return dar(conversaciones.find((c) => c.id === v[0]));
  if (/FROM radio_conversaciones WHERE huella/.test(sql)) return dar(conversaciones.find((c) => c.huella === v[0]));
  if (/FROM radio_conversaciones WHERE id = ANY/.test(sql)) return dar(...conversaciones);
  if (/FROM radio_mensajes WHERE conversacion_id/.test(sql)) return dar(...mensajes.filter((m) => m.conversacion === v[0] && !(sql.includes("NOT del_equipo") && m.delEquipo)).map((m) => ({ ...m, esteMinuto: true })).reverse());
  if (/FROM radio_mensajes ORDER/.test(sql)) return dar(...[...mensajes].reverse());
  if (/UPDATE radio_guiones SET titulo|INSERT INTO radio_guiones/.test(sql)) return dar();
  if (/count\(\*\)/.test(sql)) return dar({ cuantos: 0 });
  if (/FROM radio_guiones WHERE user_id = \$1 AND clave/.test(sql)) return dar(guion);
  return dar();
}

const antes = pool.query;
let servidor: ReturnType<express.Express["listen"]>, sitio = "";
before(async () => {
  (pool as any).query = consulta;
  const app = express();
  registrarEscribenos(app.use(express.json()));
  app.use((req, _res, next) => {
    (req as any).isAuthenticated = () => !!quien;
    (req as any).user = quien;
    next();
  });
  registrarCabinaEnVivo(app);
  registrarMensajesDeCabina(app);
  registrarGuionesDeCabina(app);
  await new Promise<void>((listo) => (servidor = app.listen(0, "127.0.0.1", listo)));
  sitio = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});
after(() => {
  (pool as any).query = antes;
  servidor.closeAllConnections();
  servidor.close();
});
beforeEach(() => {
  conversaciones = [];
  mensajes = [];
  consultas = [];
  guion = undefined;
  quien = null;
});

const pedir = async (ruta: string, metodo = "GET", cuerpo?: unknown, cabeceras: Record<string, string> = {}) => {
  const r = await fetch(sitio + ruta, { method: metodo, headers: { "User-Agent": UA, "Content-Type": "application/json", ...cabeceras }, body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo) });
  const texto = await r.text();
  return { estado: r.status, cabeceras: r.headers, texto, datos: texto.startsWith("{") || texto.startsWith("[") ? JSON.parse(texto) : null };
};
function oyente(origen = RADIO) {
  const clave = randomBytes(32).toString("base64url"), c = { Origin: origen, "X-Conversacion": clave };
  return { clave, escribir: (texto: string, con: Fila = {}) => pedir("/api/radio/escribenos", "POST", { texto, tipo: "saludo", nombre: "Ana", lugar: "Houston", lectura: "nombre", web: "", ...con }, c), leer: () => pedir("/api/radio/escribenos", "GET", undefined, c), borrar: () => pedir("/api/radio/escribenos", "DELETE", undefined, c) };
}

test("la página de la radio puede preguntar y escribir; otra página, no", async () => {
  const previo = (origen: string) => pedir("/api/radio/escribenos", "OPTIONS", undefined, { Origin: origen, "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "x-conversacion" });
  const si = await previo(RADIO);
  assert.equal(si.estado, 204);
  assert.equal(si.cabeceras.get("access-control-allow-origin"), RADIO);
  assert.match(si.cabeceras.get("access-control-allow-headers")!, /X-Conversacion/);
  assert.equal(si.cabeceras.get("access-control-allow-credentials"), null);
  for (const origen of ["https://otra.com", `${RADIO}.otra.com`, "null", "http://radio.ministerioavivandoelfuego.com"]) assert.equal((await previo(origen)).cabeceras.get("access-control-allow-origin"), null, origen);
  assert.ok(origenPermitido(RADIO, true));
  for (const origen of ["http://localhost:8137", "http://cabina.localhost:5319", undefined, ""]) assert.ok(!origenPermitido(origen, true));
  assert.ok(origenPermitido("http://localhost:8137", false));
});

test("cada oyente ve solo lo suyo, y en la base queda la huella de su clave, no la clave", async () => {
  const ana = oyente(), beto = oyente();
  assert.equal((await ana.escribir("Saludos desde Houston")).estado, 201);
  assert.equal((await beto.escribir("Oren por mi hijo Samuel", { tipo: "oracion", nombre: "Beto", lectura: "no" })).estado, 201);
  const a = (await ana.leer()).datos, b = (await beto.leer()).datos, nadie = (await pedir("/api/radio/escribenos")).datos;
  assert.deepEqual(a.mensajes.map((m: Fila) => m.texto), ["Saludos desde Houston"]);
  assert.deepEqual(b.mensajes.map((m: Fila) => m.texto), ["Oren por mi hijo Samuel"]);
  assert.deepEqual([nadie.abierto, nadie.nombre, nadie.mensajes], [true, "", []]);
  // no se le cuenta nada de la Cabina: ni el número de la conversación ni que su mensaje se marcó como delicado
  assert.deepEqual(Object.keys(b.mensajes[0]).sort(), ["cuando", "id", "lectura", "mio", "texto", "tipo"]);
  const todo = JSON.stringify(consultas);
  for (const o of [ana, beto]) {
    assert.ok(!todo.includes(o.clave));
    assert.ok(conversaciones.some((c) => c.huella === createHash("sha256").update(o.clave).digest("hex")));
  }
  assert.equal((await ana.borrar()).estado, 204);
  assert.deepEqual(mensajes.map((m) => m.texto), ["Oren por mi hijo Samuel"]);
});

test("si se manda dos veces es el mismo mensaje, y no caben siete seguidos", async () => {
  const ana = oyente();
  const uno = (await ana.escribir("Hola")).datos.mensaje, otra = (await ana.escribir("Hola")).datos.mensaje;
  assert.equal(uno.id, otra.id);
  for (let i = 2; i <= 6; i++) assert.equal((await ana.escribir(`Hola ${i}`)).estado, 201);
  const siete = await ana.escribir("Hola 7");
  assert.equal(siete.estado, 429);
  assert.equal(siete.cabeceras.get("access-control-allow-origin"), RADIO); // (o la página no podría leer por qué)
  assert.equal(mensajes.length, 6);
});

test("lo que no se puede guardar dice por qué, y una emergencia trae los números de ayuda", async () => {
  const ana = oyente();
  assert.equal((await pedir("/api/radio/escribenos", "POST", { texto: "Hola" })).estado, 400);
  assert.equal((await ana.escribir("   ")).estado, 400);
  assert.equal((await ana.escribir("a".repeat(601))).estado, 400);
  // un robot recibe un sí, pero no se guarda nada
  assert.deepEqual([(await ana.escribir("Compra aquí", { web: "http://x.com" })).estado, (await pedir("/api/radio/escribenos", "POST", { texto: "Hola" }, { "X-Conversacion": ana.clave, "User-Agent": "Googlebot/2.1" })).datos.mensaje.id, mensajes.length], [201, 0, 0]);
  assert.match((await ana.escribir("Ya no quiero vivir")).datos.ayuda, /988/);
  assert.equal(mensajes[0].delicado, true);
  conversaciones[0].bloqueada = true;
  assert.equal((await ana.escribir("¿Hola?")).estado, 403);
  assert.equal((await ana.leer()).datos.abierto, false);
});

test("una conexión no abre conversaciones sin fin, pero una iglesia entera sí cabe", () => {
  const t = Date.now();
  for (let i = 0; i < 40; i++) assert.ok(cabeOtraNueva("10.0.0.1", t + i));
  assert.ok(!cabeOtraNueva("10.0.0.1", t + 50));
  assert.ok(cabeOtraNueva("10.0.0.2", t + 50));
  assert.ok(cabeOtraNueva("10.0.0.1", t + 3600_000 + 60));
});

test("la bandeja, los guiones y el canal solo se abren para la Administración", async () => {
  const rutas: [string, string][] = [
    ["GET", "en-vivo"], ["GET", "mensajes"], ["POST", "mensajes/vistos"], ["PUT", "mensajes/ajustes"], ["PATCH", "mensajes/1"], ["DELETE", "mensajes/1"], ["POST", "conversaciones/1/contestar"], ["PATCH", "conversaciones/1"], ["DELETE", "conversaciones/1"],
    ["GET", "guiones"], ["GET", "guiones/abcdefgh1"], ["PUT", "guiones/abcdefgh1"], ["PUT", "guiones/abcdefgh1/lugar"], ["DELETE", "guiones/abcdefgh1"], ["POST", "guiones/abcdefgh1/recuperar"],
  ];
  for (const [persona, toca] of [[null, 401], [{ id: 5, role: "user" }, 403], [{ id: 6, role: "admin", pendienteRevision: true }, 403]] as const) {
    quien = persona;
    for (const [metodo, ruta] of rutas) assert.equal((await pedir(`/api/radio/cabina/${ruta}`, metodo, metodo === "GET" ? undefined : {})).estado, toca, `${metodo} ${ruta}`);
  }
  assert.equal(consultas.length, 0);
});

test("los mensajes llegan al momento a quien transmite, y si se le quita el cargo se corta su canal", async () => {
  quien = { id: 11, role: "admin" };
  const r = await fetch(`${sitio}/api/radio/cabina/en-vivo?equipo=telefono1`);
  const lee = r.body!.pipeThrough(new TextDecoderStream()).getReader();
  let llego = "";
  const hasta = async (que: string) => {
    while (!llego.includes(que)) {
      const { done, value } = await lee.read();
      if (done) return false;
      llego += value;
    }
    return true;
  };
  assert.ok(await hasta("event: listo"));
  await oyente().escribir("¿Me oyen?");
  assert.ok(await hasta("¿Me oyen?"));
  // un cambio en el guion de otra persona no le llega
  avisarCabina("guion", { clave: "de-otra-persona" }, { a: 12 });
  cerrarCabinaDe(12);
  avisarCabina("guion", { clave: "suyo" }, { a: 11 });
  assert.ok(await hasta("suyo"));
  assert.ok(!llego.includes("de-otra-persona"));
  cerrarCabinaDe(11);
  assert.equal(await hasta("nunca llega"), false);
  const rutas = fs.readFileSync(new URL("./routes.ts", import.meta.url), "utf8");
  assert.match(rutas, /app\.patch\(api\.admin\.updateRole\.path[\s\S]{0,1500}?updateUserRole\(id, role\)\);\s+cerrarCabinaDe\(id\);/);
});

test("quien transmite ve todos los mensajes, contesta y solo le llega a esa persona", async () => {
  const ana = oyente(), beto = oyente();
  await ana.escribir("Uno");
  await beto.escribir("Dos");
  quien = { id: 1, role: "admin" };
  const bandeja = (await pedir("/api/radio/cabina/mensajes")).datos;
  assert.deepEqual(bandeja.mensajes.map((m: Fila) => m.texto), ["Uno", "Dos"]);
  assert.equal((await pedir(`/api/radio/cabina/conversaciones/${conversaciones[1].id}/contestar`, "POST", { texto: "Estamos orando por ti." })).estado, 201);
  assert.deepEqual((await beto.leer()).datos.mensajes.map((m: Fila) => [m.mio, m.texto]), [[true, "Dos"], [false, "Estamos orando por ti."]]);
  assert.equal((await ana.leer()).datos.mensajes.length, 1);
});

test("los guiones son de quien los hizo, y mandar otra vez lo mismo no choca", async () => {
  quien = { id: 7, role: "admin" };
  const g = { titulo: "Viernes", fecha: null, texto: "Hola a todos", marcas: [{ d: 0, h: 4, c: "amarillo" }], lugar: 0, version: 1 };
  await pedir("/api/radio/cabina/guiones");
  await pedir("/api/radio/cabina/guiones/abcdefgh1", "DELETE", {});
  // (la base devuelve las claves de cada marca en otro orden)
  guion = { clave: "abcdefgh1", ...g, marcas: [{ c: "amarillo", d: 0, h: 4 }], version: 2, actualizado: 5, borrado: false };
  const igual = await pedir("/api/radio/cabina/guiones/abcdefgh1", "PUT", g);
  assert.deepEqual([igual.estado, igual.datos], [200, { version: 2, actualizado: 5 }]);
  const otro = await pedir("/api/radio/cabina/guiones/abcdefgh1", "PUT", { ...g, texto: "Hola" });
  assert.deepEqual([otro.estado, otro.datos.guion.texto], [409, "Hola a todos"]);
  const suyas = consultas.filter((c) => /radio_guiones/.test(c.sql) && !/borrado_at < now/.test(c.sql));
  assert.ok(suyas.length >= 5);
  for (const c of suyas) assert.ok(c.valores[0] === 7 && /user_id = \$1/.test(c.sql), c.sql);
});
