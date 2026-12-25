import assert from "node:assert/strict";
import test from "node:test";
import { aIso, paraCampo } from "./fecha-campo";

test("lo que se escribe en el campo vuelve igual después de guardarlo", () => {
  for (const v of ["2026-12-30T19:00", "2026-07-04T00:05", "2027-03-14T12:00"]) assert.equal(paraCampo(aIso(v)), v);
  assert.equal(aIso("2026-12-30T19:00"), new Date(2026, 11, 30, 19).toISOString(), "es la hora de este equipo, no la universal");
});

test("sin fecha, vacío", () => {
  assert.equal(paraCampo(null), "");
  assert.equal(paraCampo("no es una fecha"), "");
  assert.equal(aIso(""), null);
});
