/** Los pagos que se repiten: sus días, lo que ya estaba anotado a mano y lo que se acepta (shared/suscripciones.ts, server/suscripciones.ts). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { FORMA_SUSCRIPCION, SUSCRIPCIONES_SQL } from "./suscripciones";
import { MARGEN, alMes, diaDePago, emparejar, mismaCosa, pagosHasta, proximoPago, yaTocaron } from "@shared/suscripciones";

const HOY = "2026-12-25";

test("cada pago cae en su día, y el 31 pasa al último de los meses cortos sin perderse", () => {
  assert.deepEqual([0, 1, 2, 3, 13].map((n) => diaDePago("2026-01-31", "mes", n)), ["2026-01-31", "2026-02-28", "2026-03-31", "2026-04-30", "2027-02-28"]);
  assert.deepEqual([1, 4].map((n) => diaDePago("2024-02-29", "ano", n)), ["2025-02-28", "2028-02-29"]);
  assert.deepEqual([0, 1, 2].map((n) => diaDePago("2026-12-24", "semana", n)), ["2026-12-24", "2026-12-31", "2027-01-07"]);
  assert.deepEqual(pagosHasta("2026-09-09", "mes", HOY), ["2026-09-09", "2026-10-09", "2026-11-09", "2026-12-09"]);
  assert.deepEqual(pagosHasta("2026-09-09", "mes", HOY, "2026-11-09"), ["2026-12-09"]);
  assert.equal(pagosHasta("2000-01-01", "semana", HOY).at(-1), "2026-12-19");
});

test("lo que sigue se paga hasta hoy; lo que terminó, hasta su último día", () => {
  const plan = { desde: "2026-09-25", cada: "mes" as const };
  assert.deepEqual(yaTocaron({ ...plan, hasta: null }, HOY).at(-1), HOY);
  assert.deepEqual(yaTocaron({ ...plan, hasta: "2026-11-01" }, HOY), ["2026-09-25", "2026-10-25"]);
  assert.deepEqual(yaTocaron({ ...plan, desde: "2027-01-02", hasta: null }, HOY), []);
  assert.equal(proximoPago({ ...plan, hasta: null }, HOY), "2027-01-25");
  assert.equal(proximoPago({ ...plan, desde: "2027-01-02", hasta: null }, HOY), "2027-01-02");
  assert.equal(proximoPago({ ...plan, hasta: HOY }, HOY), null);
  assert.equal(proximoPago({ ...plan, hasta: "2027-03-01" }, "2027-02-25"), null);
});

test("lo que cuesta al mes", () => {
  assert.deepEqual([alMes({ monto: 20, cada: "mes" }), alMes({ monto: 99, cada: "ano" }), alMes({ monto: 6, cada: "semana" })], [20, 8.25, 26]);
});

test("se reconoce lo que ya estaba anotado a mano, y nada más", () => {
  for (const [a, b, si] of [
    ["Suscripción de Claude", "Claude", true], ["CLAUDE", "Suscripcion  mensual de claude", true], ["Supcripcion Extra De Agente de Claude", "Agente extra de Claude", true], ["Agente Extra", "Agente extra de Claude", true],
    ["Luz del local", "Alquiler del local", false], ["GitHub", "Render", false], ["Pago mensual", "Pago anual", false], ["Pago mensual", "Suscripción", false],
  ] as const) assert.equal(mismaCosa(a, b), si, `${a} / ${b}`);
  const a = { id: 4, dia: "2026-11-09" }, b = { id: 5, dia: "2026-11-09" }, c = { id: 6, dia: "2026-12-20" }, lejos = { id: 7, dia: "2026-06-01" };
  assert.deepEqual([...emparejar(["2026-11-09", "2026-12-09"], [a, b, c, lejos], MARGEN.mes)], [[a, "2026-11-09"], [c, "2026-12-09"]], "uno para cada día: el repetido y el de otra época sobran");
});

test("al guardarla se pide lo necesario", () => {
  const bien = { nombre: " Claude ", tipo: "radio", monto: 20, moneda: "USD", forma: "tarjeta", region: "", notas: null, cada: "mes", desde: "2026-03-09", hasta: null };
  assert.deepEqual(FORMA_SUSCRIPCION.parse(bien), { ...bien, nombre: "Claude", region: null });
  assert.equal(FORMA_SUSCRIPCION.safeParse({ ...bien, desde: "2027-02-01" }).success, true, "puede empezar después");
  for (const mal of [{ nombre: "" }, { monto: 0 }, { cada: "dia" }, { desde: "" }, { desde: "2026-02-30" }, { hasta: "2026-03-08" }, { hasta: "ayer" }, { tipo: "diezmo" }]) assert.equal(FORMA_SUSCRIPCION.safeParse({ ...bien, ...mal }).success, false, JSON.stringify(mal));
});

test("la tabla solo añade: no borra ni cambia lo que ya había", () => {
  assert.doesNotMatch(SUSCRIPCIONES_SQL, /\b(DROP|DELETE|TRUNCATE|RENAME|ALTER COLUMN)\b(?! SET NULL)/i);
});
