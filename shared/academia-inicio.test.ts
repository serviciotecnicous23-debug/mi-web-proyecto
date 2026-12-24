// Pruebas del siguiente paso en la academia (shared/academia-inicio.ts): npx tsx --test shared/academia-inicio.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { inicioCon, type DatosDeInicio } from "./academia-inicio";
import { NIVELES } from "./academia";

const primera = NIVELES[0].materias[0];
const segunda = NIVELES[0].materias[1];
const con = (d: Partial<DatosDeInicio>): DatosDeInicio => ({ matricula: "AAF-2026-00001", ficha: true, materias: [], vistas: [], ...d });
const cursa = (m: { id: string }, dia: string) => ({ materia_id: m.id, estado: "en-curso", inicio_at: `${dia}T12:00:00Z` });
const vista = (id: string, dia: string, completa = true) => ({ leccion_id: id, vista_at: `${dia}T12:00:00Z`, completada_at: completa ? `${dia}T13:00:00Z` : null });

test("sin matrícula o sin ficha, lo que sigue es inscribirse", () => {
  assert.deepEqual(inicioCon(con({ matricula: null, ficha: false })), { paso: "inscribirse", conMatricula: false });
  assert.deepEqual(inicioCon(con({ ficha: false })), { paso: "inscribirse", conMatricula: true });
});

test("recién inscrita, elige la primera materia del plan", () => {
  const r = inicioCon(con({}));
  assert.equal(r.paso, "elegir");
  assert.equal(r.materia?.id, primera.id);
  assert.equal(r.aprobadas, 0);
});

test("al aprobar la primera, le toca la segunda", () => {
  const r = inicioCon(con({ materias: [{ materia_id: primera.id, estado: "aprobada", inicio_at: "2026-12-01T12:00:00Z" }] }));
  assert.equal(r.paso, "elegir");
  assert.equal(r.materia?.id, segunda.id);
  assert.equal(r.aprobadas, 1);
});

test("estudiando, sigue en la primera lección que le falta", () => {
  const nueva = inicioCon(con({ materias: [cursa(primera, "2026-12-01")] }));
  assert.deepEqual([nueva.paso, nueva.leccion?.id, nueva.leccion?.n, nueva.materia?.hechas], ["estudiar", primera.lecciones[0].id, 1, 0]);
  const r = inicioCon(con({ materias: [cursa(primera, "2026-12-01")], vistas: [vista(primera.lecciones[0].id, "2026-12-02"), vista(primera.lecciones[1].id, "2026-12-03", false)] }));
  assert.deepEqual([r.leccion?.id, r.leccion?.n, r.materia?.hechas], [primera.lecciones[1].id, 2, 1]);
});

test("con las lecciones hechas, solo le falta el examen", () => {
  const r = inicioCon(con({ materias: [cursa(primera, "2026-12-01")], vistas: primera.lecciones.map((l) => vista(l.id, "2026-12-02")) }));
  assert.equal(r.paso, "estudiar");
  assert.equal(r.leccion, null);
  assert.equal(r.materia?.hechas, primera.lecciones.length);
});

test("con dos materias, sigue en la última que estudió", () => {
  const materias = [cursa(primera, "2026-12-01"), cursa(segunda, "2026-12-05")];
  assert.equal(inicioCon(con({ materias })).materia?.id, segunda.id);
  assert.equal(inicioCon(con({ materias, vistas: [vista(primera.lecciones[0].id, "2026-12-08")] })).materia?.id, primera.id);
});

test("una materia o una lección que ya no existe no lo rompe", () => {
  const r = inicioCon(con({ materias: [cursa({ id: "no-existe" }, "2026-12-01")], vistas: [vista("no-existe-1", "2026-12-02")] }));
  assert.equal(r.paso, "elegir");
});
