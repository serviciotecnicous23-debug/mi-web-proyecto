/** La lista de juegos dice lo mismo que cada juego, y ninguno se queda afuera ni sin su imagen. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { MESAS, ORDEN_MESAS } from "../../../shared/mesa/index";
import { JUEGOS } from "../../../shared/juegos-grupo";
import { CAMINOS } from "../../../shared/mesa/caminos";
import { ACCION } from "../../../shared/arcade/todos";
import { MENTE } from "../../../shared/mente/todos";
import { JUEGOS_DE_ACCION } from "./accion/juegos";
import { CATALOGO, CLASES } from "./catalogo";
import { JUEGOS_DE_MENTE } from "./mente/juegos";

test("están todos los juegos de mesa, con su nombre", () => {
  const de = CATALOGO.filter((t) => t.clase === "mesa");
  assert.deepEqual(de.map((t) => t.id).sort(), [...ORDEN_MESAS].sort());
  for (const t of de) assert.equal(t.nombre, MESAS[t.id].nombre);
});

test("están todos los de acción, con su nombre y su portada", () => {
  // «Los viajes de Pablo» es de acción, pero su tarjeta va en «Aventura»
  const de = CATALOGO.filter((t) => t.ir.startsWith("/juegos/accion/"));
  assert.deepEqual(de.filter((t) => t.clase !== "arcade").map((t) => [t.id, t.clase]), [["viajes", "aventura"]]);
  assert.deepEqual(de.map((t) => t.id).sort(), Object.keys(ACCION).sort());
  assert.deepEqual(Object.keys(JUEGOS_DE_ACCION).sort(), Object.keys(ACCION).sort());
  for (const t of de) assert.deepEqual([t.nombre, t.ir], [JUEGOS_DE_ACCION[t.id].nombre, `/juegos/accion/${t.id}`]);
});

test("están todos los de palabras y mente, con su nombre, sus fondos y su tablero de hoy", () => {
  const de = CATALOGO.filter((t) => /^\/juegos\/(mente|biblia|aventura)\//.test(t.ir)), carpetas = { mente: "mente", biblia: "preguntas", aventura: "aventura" } as const;
  assert.deepEqual(de.map((t) => t.id).sort(), Object.keys(MENTE).sort());
  assert.deepEqual(Object.keys(JUEGOS_DE_MENTE).sort(), Object.keys(MENTE).sort());
  for (const t of de) {
    const j = JUEGOS_DE_MENTE[t.id];
    assert.deepEqual([t.nombre, t.ir, t.clase, !!t.hoy, j.id], [j.nombre, `/juegos/${j.carpeta ?? "mente"}/${t.id}`, carpetas[j.carpeta ?? "mente"], !!j.deHoy, t.id]);
    for (const f of ["alto", "ancho"]) assert.ok(existsSync(new URL(`../../public/arte-juegos/v1/mente/f-${t.id}-${f}.webp`, import.meta.url)), `${t.id}: fondo ${f}`);
  }
});

test("los de preguntas entre varios se llaman como en las salas y tienen su camino", () => {
  const de = CATALOGO.filter((t) => t.ir.startsWith("/juegos/preguntas/"));
  assert.deepEqual(de.map((t) => t.id).sort(), ["esgrima", "tribus"]);
  for (const t of de) assert.deepEqual([t.nombre, t.ir, t.clase, !!CAMINOS[t.id]?.historia], [JUEGOS[t.id as "tribus"].nombre, `/juegos/preguntas/${t.id}`, "preguntas", true]);
});

test("ninguno se repite, todos tienen imagen y su clase existe", () => {
  assert.equal(new Set(CATALOGO.map((t) => t.id)).size, CATALOGO.length);
  assert.equal(new Set(CATALOGO.map((t) => t.ir)).size, CATALOGO.length);
  for (const t of CATALOGO) {
    assert.ok(existsSync(new URL(`../../public/arte-juegos/v1/${t.arte}.webp`, import.meta.url)), t.arte);
    assert.ok(CLASES.some((c) => c.id === t.clase), t.clase);
  }
  for (const c of CLASES) assert.ok(existsSync(new URL(`../../public/arte-juegos/v1/${c.arte}.webp`, import.meta.url)), c.arte);
});
