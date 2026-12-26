import assert from "node:assert/strict";
import test from "node:test";
import { estanReunidos, horaDelGrupo, nombreDelDia, proximaReunion, seReunenHoy } from "./horario";

// sábado 26 de diciembre de 2026, con la hora de este equipo
const sabado = (h: number, m = 0) => new Date(2026, 11, 26, h, m);

test("la próxima reunión cae en su día de la semana, a su hora", () => {
  assert.deepEqual(proximaReunion(4, "19:30", sabado(10)), new Date(2026, 11, 31, 19, 30), "el jueves que viene");
  assert.deepEqual(proximaReunion(0, "09:00", sabado(10)), new Date(2026, 11, 27, 9, 0), "mañana domingo");
  assert.deepEqual(proximaReunion(6, "19:30", sabado(10)), new Date(2026, 11, 26, 19, 30), "hoy, más tarde");
});

test("la de hoy sigue mientras dura (dos horas) y después pasa a la semana que viene", () => {
  assert.deepEqual(proximaReunion(6, "19:30", sabado(21, 0)), new Date(2026, 11, 26, 19, 30));
  assert.deepEqual(proximaReunion(6, "19:30", sabado(22, 0)), new Date(2027, 0, 2, 19, 30));
  assert.equal(seReunenHoy(6, "19:30", sabado(21)), true);
  assert.equal(seReunenHoy(6, "19:30", sabado(22)), false);
  assert.equal(estanReunidos(6, "19:30", sabado(20)), true);
  assert.equal(estanReunidos(6, "19:30", sabado(19)), false, "todavía no empieza");
  assert.equal(estanReunidos(6, null, sabado(20)), false, "sin hora no se sabe");
});

test("sin hora (o una que no se entiende), todo el día", () => {
  assert.deepEqual(proximaReunion(6, null, sabado(23, 59)), new Date(2026, 11, 26, 0, 0));
  assert.deepEqual(proximaReunion(1, "tarde", sabado(10)), new Date(2026, 11, 28, 0, 0));
  assert.equal(horaDelGrupo("tarde", "es-US"), "tarde");
});

test("el día y la hora en la lengua de la página", () => {
  assert.equal(nombreDelDia(4), "Jueves");
  assert.equal(nombreDelDia(0), "Domingo");
  assert.equal(nombreDelDia(null), null);
  assert.equal(nombreDelDia(9), null);
  assert.equal(horaDelGrupo("19:30", "en-US"), "7:30 PM");
});
