// El buscador del panel de administración (client/src/lib/buscar-panel.ts).
import test from "node:test";
import assert from "node:assert/strict";
import { buscarEnElPanel, type Buscable } from "./buscar-panel";

const COSAS: Buscable[] = [
  { clase: "persona", id: "1", titulo: "María Fernanda Rojas", detalle: "Miembro", mas: "maria@ejemplo.test +58 412-555-0123" },
  { clase: "persona", id: "2", titulo: "José Luis Cruz", detalle: "Maestro", mas: "jose.cruz@ejemplo.test" },
  { clase: "persona", id: "3", titulo: "Ana Marisol", mas: "" },
  { clase: "curso", id: "1", titulo: "Discipulado de los sábados" },
  { clase: "evento", id: "9", titulo: "Vigilia de fin de año", detalle: "Austin, Texas" },
  { clase: "parte", id: "events", titulo: "Eventos", mas: "vigilia congreso agenda" },
];
const ids = (q: string) => buscarEnElPanel(q, COSAS).flatMap((g) => g.items.map((x) => `${x.clase}-${x.id}`));

test("encuentra sin tildes, con varias palabras y por clases", () => {
  assert.deepEqual(ids("jose"), ["persona-2"]);
  assert.deepEqual(ids("rojas maria"), ["persona-1"]);
  assert.deepEqual(ids("vigilia"), ["parte-events", "evento-9"], "primero la parte del panel");
  assert.deepEqual(ids("mari"), ["persona-1", "persona-3"], "la que empieza así va primero");
  assert.deepEqual(ids("sabados"), ["curso-1"]);
});

test("encuentra por el correo y por el teléfono, a medias", () => {
  assert.deepEqual(ids("jose.cr"), ["persona-2"]);
  assert.deepEqual(ids("maria@"), ["persona-1"]);
  assert.deepEqual(ids("4125550"), ["persona-1"]);
  assert.deepEqual(ids("412 555-01"), ["persona-1"]);
  assert.deepEqual(ids("999999"), []);
});

test("con una letra o sin nada no busca", () => {
  for (const q of ["", " ", "a", "zz"]) assert.deepEqual(ids(q), [], q);
});

test("muestra unas pocas de cada clase y dice cuántas hay", () => {
  const muchas = Array.from({ length: 40 }, (_, i): Buscable => ({ clase: "persona", id: String(i), titulo: `Pedro ${i}` }));
  const [g] = buscarEnElPanel("pedro", muchas);
  assert.equal(g.items.length, 6);
  assert.equal(g.total, 40);
});
