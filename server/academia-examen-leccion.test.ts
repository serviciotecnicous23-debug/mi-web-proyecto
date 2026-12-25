// Cada pregunta de un examen o de una mini prueba sabe de qué lección sale (`leccionDePregunta`): así el resultado dice
// qué conviene volver a leer y lleva ahí. npx tsx --test server/academia-examen-leccion.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { materiaPorId } from "@shared/academia";
import { BANCOS } from "./academia/index";
import { leccionDePregunta } from "./academia-examen";

test("todas las preguntas de los exámenes y de las mini pruebas dicen su lección", () => {
  let vistas = 0;
  for (const [materiaId, banco] of BANCOS) {
    const m = materiaPorId(materiaId);
    assert.ok(m, materiaId);
    for (const p of [...banco.final, ...Object.values(banco.mini ?? {}).flat()]) {
      const l = leccionDePregunta(p.id);
      assert.ok(l, `${p.id} no dice su lección`);
      assert.deepEqual([l.n, l.id, l.titulo, l.materiaId, l.materia], [p.leccion, m.lecciones[p.leccion - 1].id, m.lecciones[p.leccion - 1].titulo, materiaId, m.titulo], p.id);
      vistas++;
    }
  }
  assert.ok(vistas > 2000, String(vistas));
});

test("una pregunta que no existe no inventa su lección", () => {
  assert.equal(leccionDePregunta("no-existe"), null);
});
