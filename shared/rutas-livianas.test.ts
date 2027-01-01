import { test } from "node:test";
import assert from "node:assert/strict";
import { api, buildUrl } from "./routes";
import { RUTAS, conParametros } from "./rutas-livianas";

test("las rutas livianas son las mismas que las de shared/routes.ts", () => {
  assert.equal(RUTAS.auth.me, api.auth.me.path);
  assert.equal(RUTAS.auth.login, api.auth.login.path);
  assert.equal(RUTAS.auth.register, api.auth.register.path);
  assert.equal(RUTAS.auth.logout, api.auth.logout.path);
  assert.equal(RUTAS.radio.station, api.radio.station.path);
  assert.equal(RUTAS.radio.enVivo, api.radio.enVivo.path);
  assert.equal(RUTAS.events.list, api.events.list.path);
  assert.equal(RUTAS.enrollments.list, api.enrollments.list.path);
  assert.equal(RUTAS.liveRoom.get, api.liveRoom.get.path);
});

test("conParametros arma la ruta igual que buildUrl", () => {
  assert.equal(conParametros(api.events.get.path, { id: 7 }), buildUrl(api.events.get.path, { id: 7 }));
  assert.equal(conParametros(RUTAS.events.list), buildUrl(api.events.list.path));
});
