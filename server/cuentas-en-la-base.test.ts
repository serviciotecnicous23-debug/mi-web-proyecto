// Con base de datos, las cuentas y las sesiones salen solo de ella (server/routes.ts); la memoria es para trabajar sin base.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const rutas = readFileSync("server/routes.ts", "utf8").replace(/\r\n/g, "\n");
const lineas = rutas.split("\n");

test("la memoria se usa solo después de preguntar si hay base de datos", () => {
  const usos = lineas.flatMap((l, i) => (l.includes("memoryStorage.") ? [i] : []));
  assert.ok(usos.length >= 5, "¿cambió de nombre la memoria? esta prueba ya no mira nada");
  for (const i of usos) {
    const antes = lineas.slice(Math.max(0, i - 5), i + 1).join("\n");
    assert.match(antes, /if \(!?hasDatabase/, `server/routes.ts:${i + 1} usa la memoria sin mirar hasDatabase`);
  }
});

test("si la base no guarda la cuenta, el registro lo dice y no sigue", () => {
  const desde = rutas.indexOf("app.post(api.auth.register.path");
  const registro = rutas.slice(desde, rutas.indexOf("app.post(api.auth.logout.path", desde));
  // cada intento con la base tiene su salida
  assert.equal(registro.match(/if \(hasDatabase\) return /g)?.length, 3);
  assert.match(registro, /res\.status\(503\)\.json\(\{ message: NO_SE_PUDO \}\)/);
  // y la respuesta de éxito va después de abrir la sesión sin error
  assert.match(registro, /if \(err\) return noSePudo\("abrir la sesión", err\);/);
  // el fallo entero lleva los datos de la persona: se anota solo su código
  assert.doesNotMatch(registro, /console\.\w+\([^\n]*(dbErr|input\.email)/);
});
