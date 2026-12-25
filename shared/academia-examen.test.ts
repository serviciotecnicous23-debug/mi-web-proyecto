// Lo que el alumno ve de un examen fuera de la nota (shared/academia-examen.ts): cuánto suele durar y qué conviene
// volver a leer después de un intento.
import { test } from "node:test";
import assert from "node:assert/strict";
import { MEDIDA_MINI, NIVELES, examenDe } from "./academia";
import { minutosDeExamen, paraRepasar } from "./academia-examen";

const pregunta = (n: number, bien: boolean, materia = "a") => ({ bien, leccion: { id: `${materia}-${n}`, n, titulo: `Lección ${n}`, materiaId: materia, materia: materia.toUpperCase() } });

test("los minutos de un examen van de 5 en 5 y crecen con lo que pide", () => {
  assert.equal(minutosDeExamen({ objetivas: 6, banco: 18, escritas: 0, pesoObjetiva: 100, segundos: 60, minutosEscrita: 0 }), 10);
  assert.equal(minutosDeExamen({ objetivas: 5, banco: 18, escritas: 0, pesoObjetiva: 100, segundos: 60, minutosEscrita: 0 }), 5);
  assert.equal(minutosDeExamen({ objetivas: 1, banco: 18, escritas: 0, pesoObjetiva: 100, segundos: 30, minutosEscrita: 0 }), 5, "nunca menos de 5");
  assert.equal(minutosDeExamen(MEDIDA_MINI) % 5, 0);
  const finales = NIVELES.map((n) => minutosDeExamen(examenDe(n.materias[0])));
  for (const m of finales) assert.ok(m >= 10 && m <= 60 && m % 5 === 0, String(m));
  assert.ok(finales[4] > finales[0], "el del Nivel 5 es más largo que el del Nivel 1");
});

test("lo que conviene repasar sale por lección, de la que más se falló a la que menos", () => {
  const lista = paraRepasar([pregunta(1, true), pregunta(1, false), pregunta(3, false), pregunta(3, false), pregunta(2, true), pregunta(4, false)]);
  assert.deepEqual(lista.map((x) => [x.id, x.fallos, x.de]), [["a-3", 2, 2], ["a-4", 1, 1], ["a-1", 1, 2]]);
  assert.equal(lista[0].titulo, "Lección 3");
});

test("en el integral se junta por materia", () => {
  const lista = paraRepasar([pregunta(1, false), pregunta(2, false), pregunta(1, false, "b"), pregunta(5, true, "c")], "materia");
  assert.deepEqual(lista.map((x) => [x.id, x.titulo, x.fallos, x.de]), [["a", "A", 2, 2], ["b", "B", 1, 1]]);
});

test("sin fallos, o sin saber de qué lección es, no manda a repasar nada", () => {
  assert.deepEqual(paraRepasar([pregunta(1, true)]), []);
  assert.deepEqual(paraRepasar([{ bien: false }, { bien: false, leccion: null }]), []);
});
