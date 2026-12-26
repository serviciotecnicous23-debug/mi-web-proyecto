// Amigos (26-dic-2026): el nombre que llevan los avisos de amistad nunca es un correo.
import { test } from "node:test";
import assert from "node:assert/strict";
import { nombreParaAviso } from "./amigos";

test("el aviso de amistad usa el nombre que la persona escribió", () => {
  assert.equal(nombreParaAviso({ displayName: "  María Fernanda  ", username: "maria" }), "María Fernanda");
});

test("sin nombre, usa el usuario; si el usuario es un correo, no lo muestra", () => {
  assert.equal(nombreParaAviso({ displayName: null, username: "pedro-r" }), "pedro-r");
  assert.equal(nombreParaAviso({ displayName: "", username: "alguien@correo.test" }), "Un hermano de la comunidad");
  assert.equal(nombreParaAviso({ username: "otra@correo.test" }), "Un hermano de la comunidad");
});
