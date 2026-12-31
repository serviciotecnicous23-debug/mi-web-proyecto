// Los países, los cargos y las regiones se guardan sin tilde y se enseñan con ella (shared/labels.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { withAccents } from "./labels";
import { MINISTRY_COUNTRIES, MINISTRY_POSITIONS } from "./schema";

const leer = (ruta: string) => readFileSync(new URL(`../${ruta}`, import.meta.url), "utf8");

test("cada país y cada cargo que lleva tilde se enseña con ella, y los demás salen igual", () => {
  const cambian = [...MINISTRY_COUNTRIES, ...MINISTRY_POSITIONS].filter((x) => withAccents(x) !== x).map(withAccents);
  assert.deepEqual(cambian, ["Perú", "México", "Panamá", "República Dominicana", "España", "Líder de Alabanza", "Diácono", "Líder de Jóvenes", "Líder de Niños"]);
  assert.equal(withAccents(" Peru "), "Perú");
  assert.equal(withAccents(null), "");
  // si se agrega uno a la lista, hay que decidir aquí si lleva tilde
  assert.equal(MINISTRY_COUNTRIES.length + MINISTRY_POSITIONS.length, 36);
});

test("las listas, las fichas y los Excel enseñan el país y el cargo con sus tildes", () => {
  for (const [archivo, trozo] of [
    ["client/src/pages/buscar-iglesia.tsx", "[church.city, withAccents(church.country)]"],
    ["client/src/components/admin/alianzas-fichas.tsx", "[a.city, withAccents(a.country)]"],
    ["client/src/components/planillas/model.ts", "withAccents(s.country), s.church, withAccents(s.cargo)"],
    ["server/cursos-panel.ts", "r.phone, withAccents(r.country)"],
    ["server/academia-inscripcion.ts", "[r.city, withAccents(r.country)]"],
  ]) assert.ok(leer(archivo).includes(trozo), archivo);
});
