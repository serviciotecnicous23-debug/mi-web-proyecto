// El enlace, los recados y los trozos de sonido del programa entre varios.
import assert from "node:assert/strict";
import { test } from "node:test";
import { LARGO_CODIGO, codigoDe, empacaTrozo, hazCodigo, leeRecado, leeTrozo, nombreDe } from "./invitado";

const codigo = "abcd2345fg", id = "0123456789abcdef";

test("el código se entiende como lo escriban, y no lleva letras que se confunden", () => {
  const c = hazCodigo(Uint8Array.from({ length: 16 }, (_, i) => i * 37));
  assert.equal(c.length, LARGO_CODIGO);
  assert.equal(codigoDe(c), c);
  assert.doesNotMatch(c, /[ilo01]/);
  assert.equal(codigoDe("ABCD-2345 fg"), codigo);
  for (const x of [undefined, 7, "", "abcd2345f", "abcd2345fgh", "abcd2345f0", "../../../etc"]) assert.equal(codigoDe(x), null);
});

test("el nombre llega limpio y corto", () => {
  assert.equal(nombreDe("  Ana\n  María  "), "Ana María");
  assert.equal(nombreDe("<b>Ana</b>"), "b Ana /b");
  assert.equal(Array.from(nombreDe("ñ".repeat(90))!).length, 40);
  for (const x of ["", "   ", "\u200b", null, {}]) assert.equal(nombreDe(x), null);
});

test("de los mensajes solo pasan los que se conocen", () => {
  const lee = (x: unknown) => leeRecado(JSON.stringify(x));
  assert.deepEqual(lee({ t: "hola", soy: "invitado", codigo, clave: "a".repeat(32), nombre: " Ana ", aparato: "x", r: 9, otra: 1 }), { t: "hola", soy: "invitado", codigo, clave: "a".repeat(32), nombre: "Ana", aparato: "telefono", r: 0 });
  assert.deepEqual(lee({ t: "hola", soy: "cabina", codigo, llave: "k".repeat(43), equipo: "abcdefgh", dentro: [id, "no", 4] }), { t: "hola", soy: "cabina", codigo, llave: "k".repeat(43), equipo: "abcdefgh", toma: false, dentro: [id] });
  assert.deepEqual(lee({ t: "r", a: id, r: { k: "mic" } }), { t: "r", a: id, r: { k: "mic" } });
  assert.deepEqual(lee({ t: "deja", id }), { t: "deja", id });
  for (const x of [{ t: "hola", soy: "invitado", codigo, clave: "corta", nombre: "Ana" }, { t: "hola", soy: "invitado", codigo: "x", clave: "a".repeat(32), nombre: "Ana" }, { t: "hola", soy: "cabina", codigo, llave: "", equipo: "abcdefgh" }, { t: "r", r: "texto" }, { t: "r", a: "otro", r: {} }, { t: "deja", id: "x" }, { t: "nada" }, [], null, 4])
    assert.equal(lee(x), null, JSON.stringify(x));
  assert.equal(leeRecado("{"), null);
});

test("el sonido que pasa por la página va y vuelve igual; lo mal hecho, no", () => {
  const t = leeTrozo(empacaTrozo({ opus: true, n: 3, cuenta: 258, datos: new Uint8Array([7, 8, 9]) }))!;
  assert.deepEqual({ ...t, datos: [...t.datos] }, { opus: true, n: 3, cuenta: 2, datos: [7, 8, 9] });
  for (const b of [[], [1, 0, 1, 0], [2, 0, 1, 0, 5], [1, 3, 1, 0, 5]]) assert.equal(leeTrozo(Uint8Array.from(b)), null);
  assert.equal(leeTrozo(new Uint8Array(2000).fill(1)), null);
});
