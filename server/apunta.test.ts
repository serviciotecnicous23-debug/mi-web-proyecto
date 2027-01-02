// El pool en línea: quien tiene el turno manda cómo apunta y solo eso les llega a los demás de su sala. De verdad: las rutas y la red, con la base simulada.
import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import express from "express";
import WebSocket from "ws";
import { RED_RUTA } from "@shared/ciudad";

process.env.DATABASE_URL ??= "postgres://nadie@127.0.0.1:1/nada";
const { pool } = await import("./db");
const { registrarRedCiudad } = await import("./ciudad-red");
const { registerJuegosGrupoRoutes } = await import("./juegos-grupo");

const pausa = (ms = 140) => new Promise((ok) => setTimeout(ok, ms));

test("la puntería solo la manda quien tiene el turno, y lo raro no tumba nada", async (t) => {
  const consulta = async (sql: string, v: unknown[] = []) => {
    const u = Number(v[0]);
    const fila = { id: u + 100, user_id: u, casa: u + 100, name: `P${u}`, username: `p${u}`, display_name: `P${u}`, path: "sacerdocio", is_active: true, plot: 1, barrio: 1, merito: 0, instruction_parts: [], estudios: 0, creado: "2027-01-01", dias_sin_servir: 0 };
    const rows = /FROM users u\s+JOIN game_characters|FROM game_characters c JOIN users u/.test(sql) ? [fila] : [];
    return { rows, rowCount: 1 };
  };
  t.mock.method(pool, "query", consulta as never);
  t.mock.method(pool, "connect", (async () => ({ query: consulta, release: () => {} })) as never);

  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => {
    const id = Number(req.headers["x-cuenta"]);
    Object.assign(req, { isAuthenticated: () => true, user: { id, isActive: true } });
    next();
  });
  registerJuegosGrupoRoutes(app);
  const http = createServer(app);
  registrarRedCiudad(http, (req, _res, next) => {
    Object.assign(req, { session: { passport: { user: Number(req.headers["x-cuenta"]) } } });
    next();
  });
  await new Promise<void>((ok) => http.listen(0, "127.0.0.1", ok));
  const base = `127.0.0.1:${(http.address() as AddressInfo).port}`;

  const redes = new Map<number, WebSocket>(), llegan = new Map<number, unknown[]>();
  t.after(() => {
    for (const ws of redes.values()) ws.terminate();
    http.closeAllConnections();
    http.close();
    mock.restoreAll();
  });
  for (const u of [1, 2, 3]) {
    const ws = new WebSocket(`ws://${base}${RED_RUTA}?mesa=1`, { headers: { origin: `http://${base}`, "x-cuenta": String(u) } });
    redes.set(u, ws);
    llegan.set(u, []);
    ws.on("message", (b) => {
      const m = JSON.parse(String(b));
      if (m.t === "sala-apunta") llegan.get(u)!.push(m);
    });
    await new Promise((ok, mal) => (ws.once("open", ok), ws.once("error", mal)));
  }
  const pide = async (u: number, ruta: string, body: unknown) => {
    const r = await fetch(`http://${base}/api/jerusalen/juegos/sala${ruta}`, { method: "POST", headers: { "Content-Type": "application/json", "x-cuenta": String(u) }, body: JSON.stringify(body) });
    const d = (await r.json()) as any;
    assert.equal(r.status, 200, `${ruta}: ${d.message}`);
    return d.sala;
  };
  const manda = async (u: number, m: unknown) => {
    redes.get(u)!.send(typeof m === "string" ? m : JSON.stringify(m));
    await pausa();
  };
  const todo = () => [1, 2, 3].map((u) => llegan.get(u)!.splice(0));

  const { codigo } = await pide(1, "", { juego: "mesa", mesa: "pool" });
  await pide(2, "/unirme", { codigo });
  // antes de empezar no pasa nada
  await manda(1, { t: "apunta", d: [1] });
  assert.deepEqual(todo(), [[], [], []]);
  await pide(2, "/listo", {});
  const sala = await pide(1, "/empezar", {});
  const yo = sala.partida.mesa.miAsiento as number;
  const [toca, espera] = sala.partida.mesa.juegan.includes(yo) ? [1, 2] : [2, 1];
  const de = sala.partida.mesa.juegan[0];

  await manda(toca, { t: "apunta", d: [-1_100_000, 2, 3, 4, 5, 1_100_000, 7] });
  const llego = [1, 2, 3].map((u) => (u === espera ? [{ t: "sala-apunta", de, d: [-1_100_000, 2, 3, 4, 5, 1_100_000, 7] }] : []));
  assert.deepEqual(todo(), llego);

  // quien no tiene el turno, y quien no está en la sala
  await manda(espera, { t: "apunta", d: [7] });
  await manda(3, { t: "apunta", d: [7] });
  assert.deepEqual(todo(), [[], [], []]);

  for (const d of [undefined, null, "12", {}, [], ["1"], [null], [1.5], [1_100_001], [-1_100_001], [1, 2, 3, 4, 5, 6, 7, 8], [[1]]]) await manda(toca, { t: "apunta", d });
  await manda(toca, '{"t":"apunta","d":[1e999]}');
  for (const m of ["null", "7", "{", '{"t":"apunta"}']) await manda(toca, m);
  assert.deepEqual(todo(), [[], [], []]);

  // el freno: de un golpe solo pasa la primera, sin cerrar la conexión
  for (let i = 0; i < 20; i++) redes.get(toca)!.send(JSON.stringify({ t: "apunta", d: [i] }));
  await pausa();
  assert.deepEqual(llegan.get(espera)!.splice(0), [{ t: "sala-apunta", de, d: [0] }]);
  assert.equal(redes.get(toca)!.readyState, WebSocket.OPEN);
  // mil números (más de lo que admite la red): esa conexión se cierra, y el servidor sigue
  await manda(toca, { t: "apunta", d: Array(1000).fill(1) });
  assert.deepEqual(todo(), [[], [], []]);
  await pide(espera, "/salir", {});
  await pide(toca, "/salir", {});
});
