/** «Mi iglesia»: cuál se mira, quién hace tiempo que no entra, lo que se acepta y quién puede contestar. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { DatosDeContacto } from "./mi-iglesia";
import { cualIglesia, haceTiempoQueNoEntra } from "@shared/mi-iglesia";

test("la Administración ve la que pidió, si no la suya, si no donde alguien espera", () => {
  const tres = [{ id: 1, nombre: "A", piden: 0 }, { id: 2, nombre: "B", piden: 2 }, { id: 3, nombre: "C", piden: 0 }];
  assert.equal(cualIglesia(tres, 3, 1), 3);
  assert.equal(cualIglesia(tres, 99, 1), 1);
  assert.equal(cualIglesia(tres, null, null), 2);
  assert.equal(cualIglesia(tres.slice(0, 1), null, 7), 1);
  assert.equal(cualIglesia([], null, null), null);
});

test("hace tiempo que no entra: más de 30 días, o nunca", () => {
  const ahora = Date.parse("2026-12-26T00:00:00Z");
  assert.equal(haceTiempoQueNoEntra({ ultima: null }, ahora), true);
  assert.equal(haceTiempoQueNoEntra({ ultima: "2026-11-20T00:00:00Z" }, ahora), true);
  assert.equal(haceTiempoQueNoEntra({ ultima: "2026-12-01T00:00:00Z" }, ahora), false);
});

test("los datos de la iglesia: lo vacío se borra, los enlaces van completos y nadie cambia el nombre ni la alianza", () => {
  assert.deepEqual(DatosDeContacto.parse({ direccion: " Calle 1 ", telefono: "", correo: "", web: "https://a.org", nombre: "Otra", allianceStatus: "activa" }), { direccion: "Calle 1", telefono: null, correo: null, web: "https://a.org" });
  for (const mal of [{ web: "a.org" }, { facebook: "javascript:alert(1)" }, { correo: "hola" }, { foto: "data:image/png;base64,xx" }, { direccion: "x".repeat(301) }]) assert.equal(DatosDeContacto.safeParse(mal).success, false, JSON.stringify(mal));
});

test("solo contesta quien administra esa iglesia o la Administración", () => {
  const codigo = readFileSync(new URL("./mi-iglesia.ts", import.meta.url), "utf8");
  assert.match(codigo, /req\.user!\.role === "admin_iglesia" && req\.user!\.churchId === iglesia\)/);
  assert.match(codigo, /if \(!encargadoDe\(req, Number\(pedida\.target_church_id\)\)\) return res\.sendStatus\(403\);\s+if \(pedida\.status !== "solicitado"\)/);
  assert.equal([...codigo.matchAll(/if \(!encargadoDe\(req, id\)\) return res\.sendStatus\(403\);/g)].length, 2);
  assert.doesNotMatch(readFileSync(new URL("./routes.ts", import.meta.url), "utf8"), /app\.(post|patch)\("\/api\/member-channeling/);
});
