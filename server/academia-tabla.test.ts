// Los datos de la tabla de alumnos (server/academia-tabla.ts) y las prácticas del vistazo, con el catálogo de verdad.
import { test } from "node:test";
import assert from "node:assert/strict";
import { NIVELES } from "@shared/academia";
import type { MateriaAvance } from "@shared/academia-direccion";
import { datosDeAvances, esperadoDe, leccionesQueCuestan, repasoDe, tiempoPorLeccion } from "./academia-tabla";
import { practicasDe } from "./academia-vistazo";

const n1 = NIVELES[0].materias;
const avance = (id: string, x: Partial<MateriaAvance> = {}): MateriaAvance => {
  const m = n1.find((y) => y.id === id)!;
  return { id, titulo: m.titulo, nivel: 1, inscrita: "2026-12-01T00:00:00Z", estado: "en-curso", lecciones: 0, de: m.lecciones.length, versiculo: false, intentos: 0, mejor: null, nota: null, aprobada: null, certificado: null, ...x };
};

test("el puntaje suma la nota de las aprobadas y lo ganado en las que cursa", () => {
  const [a, b, c] = n1;
  const d = datosDeAvances([
    avance(a.id, { estado: "aprobada", nota: 92, lecciones: a.lecciones.length }),
    avance(b.id, { nota: 31, lecciones: b.lecciones.length }),
    avance(c.id, { nota: 12, lecciones: 2 }),
  ], 1, []);
  assert.equal(d.puntaje, 135);
  assert.equal(d.deAprobadas, 92);
  assert.equal(d.promedio, 92, "el promedio es solo de las aprobadas");
  assert.equal(d.listas, 1, "la segunda ya tiene todas sus lecciones");
  assert.deepEqual(d.ahora, { id: c.id, titulo: c.titulo, lecciones: 2, de: c.lecciones.length }, "la última en que se inscribió");
  assert.equal(d.nivelNombre, NIVELES[0].nombre);
  assert.ok(d.nivelPct > 0 && d.nivelPct < 100);
});

test("sin materias no hay puntaje ni avance; con el nivel cerrado, 100", () => {
  const nada = datosDeAvances([], 1, []);
  assert.deepEqual([nada.puntaje, nada.promedio, nada.nivelPct, nada.ahora], [0, null, 0, null]);
  assert.equal(datosDeAvances([], 1, [1]).nivelPct, 100);
  assert.equal(datosDeAvances([], 2, [1]).nivelPct, 0, "ya pasó al Nivel 2: empieza de nuevo");
});

test("el tiempo por lección compara con lo que se espera de esas mismas lecciones", () => {
  const [l1, l2] = n1[0].lecciones;
  assert.ok(esperadoDe(l1.id) >= 300, "ninguna lección pide menos de 5 minutos");
  const t = tiempoPorLeccion([{ id: l1.id, segundos: 600 }, { id: l2.id, segundos: 1200 }, { id: "no-existe", segundos: 9000 }, { id: l1.id, segundos: 0 }])!;
  assert.equal(t.segundos, 900);
  assert.equal(t.medidas, 2);
  assert.equal(t.esperado, Math.round((esperadoDe(l1.id) + esperadoDe(l2.id)) / 2));
  assert.equal(tiempoPorLeccion([]), null);
});

test("las lecciones que le cuestan son las de las materias que cursa, con las reglas del vistazo", () => {
  const [a, b] = n1;
  const avances = [avance(a.id, { estado: "aprobada", nota: 80 }), avance(b.id)];
  const fila = (id: string, x: object = {}) => ({ id, segundos: 0, hecha: true, repaso: {}, ...x });
  const floja = { primera: 30, mejor: 50, intentos: 3 };
  const lecciones = [...a.lecciones, ...b.lecciones].map((l) => fila(l.id));
  const practicas = new Map([[a.lecciones[0].id, floja], [b.lecciones[0].id, floja], [b.lecciones[1].id, { primera: 90, mejor: 90, intentos: 1 }]]);
  assert.equal(leccionesQueCuestan(avances, lecciones, practicas, new Map()), 1, "la de la materia aprobada ya no cuenta");
  assert.equal(leccionesQueCuestan(avances, lecciones, practicas, new Map([[b.lecciones[1].id, 1]])), 1, "un error solo es normal");
  assert.equal(leccionesQueCuestan(avances, lecciones, practicas, new Map([[b.lecciones[1].id, 2]])), 2);
  assert.equal(leccionesQueCuestan(avances, [], new Map(), new Map()), 0);
});

test("el repaso cuenta lo que acertó a la primera", () => {
  assert.deepEqual(repasoDe({ a: { primera: true, ok: true }, b: { primera: false, ok: true }, c: { ok: true }, d: null, e: 3 }), { bien: 2, total: 3 });
  assert.equal(repasoDe({}), null);
  assert.equal(repasoDe(null), null);
});

test("cada práctica guarda la primera nota, la mejor, las veces y lo que tarda", () => {
  const x = (puntaje: number, segundos: number | null) => ({ clave: "l1", materiaId: "m", puntaje, segundos, fecha: "2026-12-20T00:00:00Z" });
  assert.deepEqual(practicasDe([x(40, 300), x(90, null), x(70, 500)]).get("l1"), { primera: 40, mejor: 90, intentos: 3, segundos: 400 });
});
