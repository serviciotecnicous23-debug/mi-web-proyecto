// POST /api/logout (salirDeLaCuenta, server/avisos-al-salir.ts) con el express, express-session y passport de verdad: los
// avisos de este aparato se quitan de la cuenta que sale, solo de ella, también si la base falla a mitad de la salida.
// passport cierra la sesión en dos pasos (la guarda sin la cuenta y después la cambia por una nueva): antes, si fallaba el
// segundo, la sesión quedaba cerrada con la suscripción puesta y ya no había cuenta para quitarla.
import { test } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import express from "express";
import session from "express-session";
import { Passport } from "passport";
import { salirDeLaCuenta } from "./avisos-al-salir";

const E = "https://fcm.googleapis.com/fcm/send/aparato-de-prueba:APA91bQ";
const DE_OTRA = "https://fcm.googleapis.com/fcm/send/aparato-de-otra-cuenta";

type Falla = "guardar" | "borrar-la-vieja";

/** Un servidor con la salida de verdad, un almacén de sesiones que puede fallar una vez y la tabla de suscripciones. */
async function servidor() {
  const almacen = new session.MemoryStore();
  let falla: Falla | null = null;
  const borrarSesion = almacen.destroy.bind(almacen);
  const guardarSesion = almacen.set.bind(almacen);
  almacen.destroy = (sid: string, listo?: (err?: unknown) => void) => {
    if (falla === "borrar-la-vieja") return (falla = null), listo?.(new Error("la base no contesta"));
    borrarSesion(sid, listo);
  };
  almacen.set = (sid: string, datos: session.SessionData, listo?: (err?: unknown) => void) => {
    if (falla === "guardar") return (falla = null), listo?.(new Error("la base no contesta"));
    guardarSesion(sid, datos, listo);
  };
  // la tabla push_subscriptions: Ana (7) en este aparato y Beto (8) en otro
  const filas = [{ userId: 7, endpoint: E }, { userId: 8, endpoint: DE_OTRA }];
  const borrar = async (userId: number, endpoint: string) => {
    const antes = filas.length;
    for (let i = filas.length - 1; i >= 0; i--) if (filas[i].userId === userId && filas[i].endpoint === endpoint) filas.splice(i, 1);
    return antes - filas.length;
  };
  const pasaporte = new Passport();
  pasaporte.serializeUser((u: Express.User, listo) => listo(null, u.id));
  pasaporte.deserializeUser((id: number, listo) => listo(null, { id } as unknown as Express.User));
  const app = express();
  app.use(express.json());
  app.use(session({ secret: "prueba", resave: false, saveUninitialized: false, store: almacen }));
  app.use(pasaporte.initialize());
  app.use(pasaporte.session());
  app.post("/entrar", (req, res) => req.login({ id: 7 } as unknown as Express.User, (err) => (err ? res.sendStatus(500) : res.json({ ok: true }))));
  app.get("/api/user", (req, res) => (req.isAuthenticated() ? res.json({ id: req.user!.id }) : res.sendStatus(401)));
  app.post("/api/logout", salirDeLaCuenta(borrar));
  const http = app.listen(0, "127.0.0.1");
  await new Promise((listo) => http.once("listening", listo));
  const base = `http://127.0.0.1:${(http.address() as AddressInfo).port}`;
  let galleta = "";
  const pedir = async (metodo: string, ruta: string, cuerpo?: unknown) => {
    const r = await fetch(base + ruta, {
      method: metodo,
      headers: { ...(galleta ? { cookie: galleta } : {}), ...(cuerpo ? { "content-type": "application/json" } : {}) },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    });
    const nueva = r.headers.get("set-cookie");
    if (nueva) galleta = nueva.split(";")[0];
    const texto = await r.text();
    let datos: unknown = texto;
    try {
      datos = JSON.parse(texto);
    } catch {
      // no era JSON
    }
    return { estado: r.status, datos };
  };
  return {
    pedir,
    filas,
    fallaLaProxima: (cual: Falla) => void (falla = cual),
    cerrar: () => new Promise<void>((listo) => http.close(() => listo())),
  };
}

/** Corre `trabajo` sin que sus errores esperados ensucien la salida de las pruebas, y devuelve lo que se anotó. */
async function callando<T>(trabajo: () => Promise<T>): Promise<{ valor: T; anotado: string[] }> {
  const antes = console.error;
  const anotado: string[] = [];
  console.error = (...partes: unknown[]) => void anotado.push(partes.map(String).join(" "));
  try {
    return { valor: await trabajo(), anotado };
  } finally {
    console.error = antes;
  }
}

test("al salir, quita la suscripción de este aparato de la cuenta que sale y dice de cuál era; la de otra cuenta queda", async () => {
  const s = await servidor();
  try {
    assert.equal((await s.pedir("POST", "/entrar")).estado, 200);
    assert.equal((await s.pedir("GET", "/api/user")).estado, 200);
    assert.deepEqual(await s.pedir("POST", "/api/logout", { endpoint: E }), { estado: 200, datos: { ok: true, avisos: { quitada: true, cuenta: 7 } } });
    assert.equal((await s.pedir("GET", "/api/user")).estado, 401, "la sesión se cerró");
    assert.deepEqual(s.filas, [{ userId: 8, endpoint: DE_OTRA }]);
  } finally {
    await s.cerrar();
  }
});

test("si falla el segundo paso (borrar la sesión vieja), la cuenta ya salió: contesta que sí y quita los avisos", async () => {
  const s = await servidor();
  try {
    await s.pedir("POST", "/entrar");
    s.fallaLaProxima("borrar-la-vieja");
    const { valor, anotado } = await callando(() => s.pedir("POST", "/api/logout", { endpoint: E }));
    assert.deepEqual(valor, { estado: 200, datos: { ok: true, avisos: { quitada: true, cuenta: 7 } } });
    assert.equal((await s.pedir("GET", "/api/user")).estado, 401);
    assert.deepEqual(s.filas, [{ userId: 8, endpoint: DE_OTRA }], "antes quedaba a nombre de Ana, y ya no había cuenta para quitarla");
    // en el registro, solo el código del fallo
    assert.deepEqual(anotado, ["[salir] La sesión se cerró, pero no se pudo borrar la vieja: ?"]);
    // tocar otra vez «Cerrar sesión» ya no tiene qué quitar, y no se cae
    assert.deepEqual(await s.pedir("POST", "/api/logout", { endpoint: E }), { estado: 200, datos: { ok: true, avisos: null } });
  } finally {
    await s.cerrar();
  }
});

test("si falla el primer paso (guardar la sesión), contesta 500, pero los avisos se quitan igual y dice de qué cuenta eran", async () => {
  const s = await servidor();
  try {
    await s.pedir("POST", "/entrar");
    s.fallaLaProxima("guardar");
    const { valor, anotado } = await callando(() => s.pedir("POST", "/api/logout", { endpoint: E }));
    assert.deepEqual(valor, { estado: 500, datos: { message: "Error al cerrar sesión", avisos: { quitada: true, cuenta: 7 } } });
    assert.deepEqual(s.filas, [{ userId: 8, endpoint: DE_OTRA }], "quien tocó «Cerrar sesión» se va de este aparato: sus mensajes no siguen saliendo");
    assert.deepEqual(anotado, ["[salir] No se pudo cerrar la sesión: ?"]);
  } finally {
    await s.cerrar();
  }
});

test("sin sesión, sin dirección o con la dirección de otra cuenta, no se toca la suscripción de nadie", async () => {
  const s = await servidor();
  try {
    assert.deepEqual(await s.pedir("POST", "/api/logout", { endpoint: E }), { estado: 200, datos: { ok: true, avisos: null } }, "ya había salido");
    await s.pedir("POST", "/entrar");
    assert.deepEqual(await s.pedir("POST", "/api/logout"), { estado: 200, datos: { ok: true, avisos: null } }, "este navegador no tiene avisos");
    assert.equal((await s.pedir("GET", "/api/user")).estado, 401);
    await s.pedir("POST", "/entrar");
    assert.deepEqual(await s.pedir("POST", "/api/logout", { endpoint: DE_OTRA }), { estado: 200, datos: { ok: true, avisos: { quitada: false, cuenta: 7 } } }, "no era de Ana");
    assert.equal(s.filas.length, 2);
  } finally {
    await s.cerrar();
  }
});
