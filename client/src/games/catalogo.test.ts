/** La lista de juegos dice lo mismo que cada juego, y ninguno se queda afuera ni sin su imagen. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { MESAS, ORDEN_MESAS } from "../../../shared/mesa/index";
import { CATALOGO, CLASES } from "./catalogo";

test("están todos los juegos de mesa, con su nombre", () => {
  const de = CATALOGO.filter((t) => t.clase === "mesa");
  assert.deepEqual(de.map((t) => t.id).sort(), [...ORDEN_MESAS].sort());
  for (const t of de) assert.equal(t.nombre, MESAS[t.id].nombre);
});

test("ninguno se repite, todos tienen imagen y su clase existe", () => {
  assert.equal(new Set(CATALOGO.map((t) => t.id)).size, CATALOGO.length);
  assert.equal(new Set(CATALOGO.map((t) => t.ir)).size, CATALOGO.length);
  for (const t of CATALOGO) {
    assert.ok(existsSync(new URL(`../../public/arte-juegos/v1/${t.arte}.webp`, import.meta.url)), t.arte);
    assert.ok(CLASES.some((c) => c.id === t.clase), t.clase);
  }
});
