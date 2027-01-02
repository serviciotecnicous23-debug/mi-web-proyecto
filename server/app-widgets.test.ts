// La ruta de los widgets de la aplicación: qué enseña con cuenta y sin ella, y que nunca lleve lo que no debe. Con una base de mentira.
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import test, { after, before, mock } from "node:test";
import express from "express";
import { NIVELES } from "@shared/academia";
import type { DatosDeWidgets } from "@shared/app-widgets";
import { registerAppWidgetsRoutes } from "./app-widgets";
import { diaTexas } from "./academia-comun";
import { pool } from "./db";
import { storage } from "./storage";

const primera = NIVELES[0].materias[0];
const manana = new Date(Date.now() + 86_400_000);
Object.assign(storage, {
  listPublishedEvents: async () => [{ id: 1, title: "Vigilia", description: "", eventDate: manana, eventEndDate: null, location: "Houston", meetingUrl: "https://zoom.us/j/secreto", isPublished: true }],
  listPrayerActivities: async () => [{ id: 2, title: "Oración", isActive: true, scheduledDate: manana, meetingUrl: "https://zoom.us/j/secreto", user: { username: "quien.la.puso", displayName: null } }],
  getSiteContent: async () => null,
});
let falla = false;
(pool as { query: unknown }).query = async (sql: string) => {
  if (falla) throw new Error("se cayó la base");
  if (/SELECT a\.matricula/.test(sql)) return { rows: [{ matricula: "AAF-1", ficha: true }] };
  if (/FROM academia_materias/.test(sql)) return { rows: [{ materia_id: primera.id, estado: "en-curso", inicio_at: new Date() }] };
  if (/FROM academia_lecciones/.test(sql)) return { rows: [] };
  if (/academia_abierta/.test(sql)) return { rows: [{ content: "1" }] };
  if (/SELECT racha/.test(sql)) return { rows: [{ racha: 4, racha_fecha: diaTexas(), racha_gracia: null }] };
  return { rows: [] };
};
const app = express();
app.use((req, _res, sigue) => {
  const user = req.get("x-cuenta") ? { id: 7, role: "miembro", isActive: true } : undefined;
  Object.assign(req, { user, isAuthenticated: () => !!user, session: { cookie: { expires: req.get("x-cuenta") === "prestado" ? null : manana } } });
  sigue();
});
registerAppWidgetsRoutes(app);
const servidor = app.listen(0, "127.0.0.1");
before(() => new Promise<void>((r) => (servidor.listening ? r() : servidor.once("listening", () => r()))));
after(() => servidor.close());
const pedir = (cuenta?: string) => fetch(`http://127.0.0.1:${(servidor.address() as AddressInfo).port}/api/app/widgets`, { headers: cuenta ? { "x-cuenta": cuenta } : {} });

test("con cuenta: por dónde va en la academia, su racha y lo que viene", async () => {
  const r = await pedir("yo");
  assert.equal(r.headers.get("cache-control"), "private, no-store");
  const d = (await r.json()) as DatosDeWidgets;
  assert.deepEqual(d.cuenta, { id: 7 });
  assert.equal(d.academia?.paso, "estudiar");
  assert.equal(d.academia?.leccion?.n, 1);
  assert.equal(d.academia!.ir, `/academia/leccion/${primera.lecciones[0].id}`);
  assert.ok(d.academia!.materia!.lecciones > 0 && d.academia!.materia!.nivel === 1);
  assert.equal(d.academia?.racha?.dias, 4);
  assert.deepEqual(d.viene.map((c) => c.tipo).sort(), ["evento", "oracion"]);
});

test("sin cuenta: lo de todos, y nada de nadie", async () => {
  const d = (await (await pedir()).json()) as DatosDeWidgets;
  assert.equal(d.cuenta, null);
  assert.equal(d.academia, null);
  assert.equal(d.viene.length, 2);
});

test("quien entró sin «Recordarme» no deja su avance a la vista en un teléfono que no es suyo", async () => {
  const d = (await (await pedir("prestado")).json()) as DatosDeWidgets;
  assert.equal(d.cuenta, null);
  assert.equal(d.academia, null);
  assert.equal(d.viene.length, 2);
});

test("queda a la vista en el teléfono: ni enlaces de reuniones ni quién las puso", async () => {
  assert.doesNotMatch(await (await pedir("yo")).text(), /zoom|secreto|quien\.la\.puso|AAF-1/);
});

test("si la base falla, 500: el teléfono se queda con lo que tenía en vez de creer que salió de su cuenta", async () => {
  falla = true;
  assert.equal((await pedir("yo")).status, 500);
  // tampoco cuando ya hay que volver a preguntar si la academia está abierta, ni en los segundos de después
  mock.timers.enable({ apis: ["Date"], now: Date.now() + 40_000 });
  assert.equal((await pedir("yo")).status, 500);
  falla = false;
  const d = (await (await pedir("yo")).json()) as DatosDeWidgets;
  assert.equal(d.academia?.paso, "estudiar");
  mock.timers.reset();
});
