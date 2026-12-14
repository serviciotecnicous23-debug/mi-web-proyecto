// Cómo junta las clases cn(): npx tsx --test client/src/lib/utils.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { cn } from "./utils";

test("un tamaño de letra no le quita el interlineado que iba antes", () => {
  // el CardTitle trae «leading-none» y quien lo usa le pone «text-lg»: el título no debe quedar más alto
  assert.equal(cn("font-semibold leading-none tracking-tight", "text-lg"), "font-semibold leading-none tracking-tight text-lg");
  assert.equal(cn("leading-relaxed text-base"), "leading-relaxed text-base");
});

// armada a trozos: Tailwind lee los archivos y, si ve la clase entera, mete una regla de sobra en el CSS
const tamanoConInterlineado = ["text-lg", "7"].join("/");

test("un tamaño que trae su interlineado sí lo reemplaza, y los conflictos de siempre se resuelven", () => {
  assert.equal(cn("leading-none", tamanoConInterlineado), tamanoConInterlineado);
  assert.equal(cn("text-2xl font-semibold", "text-lg"), "font-semibold text-lg");
  assert.equal(cn("px-4 py-2", "p-6"), "p-6");
});
