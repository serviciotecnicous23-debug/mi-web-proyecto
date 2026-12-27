// El nombre que ven los demás (nombrePublico en shared/alias.ts, 27-dic-2026). Las cuentas viejas tienen su correo como
// nombre de usuario, y el servidor armaba a mano «nombre o usuario» en avisos, correos, vistas previas y listas, donde el
// filtro de datos privados no llega: si la persona no había puesto nombre, salía su correo. Esta prueba vigila la función
// común: con un usuario que es un correo da el alias, nunca el correo, y nunca «miembro-NaN».
import { test } from "node:test";
import assert from "node:assert/strict";
import { aliasPublico, nombrePublico, pareceCorreo } from "./alias";

const CORREO = "ana@correo.com";

test("con nombre visible sale ese nombre, sin espacios de más", () => {
  assert.equal(nombrePublico({ id: 7, displayName: "Ana María", username: CORREO }), "Ana María");
  assert.equal(nombrePublico({ id: 7, displayName: "  Pedro  ", username: "pedro" }), "Pedro");
});

test("sin nombre y con un correo de usuario sale el alias, nunca el correo", () => {
  for (const displayName of [null, undefined, "", "   "]) {
    assert.equal(nombrePublico({ id: 7, displayName, username: CORREO }), "miembro-7", `nombre ${JSON.stringify(displayName)}`);
  }
  assert.equal(nombrePublico({ id: 7, displayName: null, username: `  ${CORREO} ` }), "miembro-7", "con espacios alrededor también es un correo");
  // el número de la cuenta puede llegar como texto desde una fila de la base
  assert.equal(nombrePublico({ id: "12", displayName: null, username: CORREO }), "miembro-12");
});

test("sin un número de cuenta de verdad, «miembro» a secas (nada de «miembro-NaN»)", () => {
  for (const id of [undefined, null, Number.NaN, 0, -3, 7.5, "abc", "", "7a", Infinity]) {
    const nombre = nombrePublico({ id, displayName: "", username: CORREO });
    assert.equal(nombre, "miembro", `con el número ${String(id)}`);
    assert.ok(!pareceCorreo(nombre));
  }
});

test("sin nombre y con un usuario que no es correo sale el usuario", () => {
  assert.equal(nombrePublico({ id: 7, displayName: "", username: "pedro_23" }), "pedro_23");
  assert.equal(nombrePublico({ id: 7, displayName: null, username: "juan.perez" }), "juan.perez");
});

test("sin nada sale lo que pide cada lugar", () => {
  assert.equal(nombrePublico({}), "Miembro");
  assert.equal(nombrePublico({ id: 3, displayName: null, username: null }, "Un vecino"), "Un vecino");
  assert.equal(nombrePublico({ id: 3, displayName: 42, username: ["x"] }, "Alguien"), "Alguien", "lo que no es texto no cuenta");
});

test("el alias de siempre no cambia, y ya no dice «miembro-NaN»", () => {
  assert.equal(aliasPublico("Ana María", 7), "ana-maria");
  assert.equal(aliasPublico(null, 7), "miembro-7");
  assert.equal(aliasPublico(null, "7"), "miembro-7");
  assert.equal(aliasPublico(null, Number(undefined)), "miembro", "una fila sin número de cuenta");
  assert.equal(aliasPublico(null, Number.NaN), "miembro");
  assert.equal(aliasPublico("", -1), "miembro");
});
