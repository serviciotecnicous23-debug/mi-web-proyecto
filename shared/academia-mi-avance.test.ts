// Lo que el alumno ve de su avance en «Mis notas» (shared/academia-mi-avance.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { REFORZAR_TOPE, miAvanceDe, motivosReforzar } from "./academia-mi-avance";
import { dificultadesDe, type LeccionVista, type MateriaVista } from "./academia-vistazo";

const HECHA = "2026-12-20T18:00:00.000Z";
const leccion = (n: number, x: Partial<LeccionVista> = {}): LeccionVista => ({
  n, id: `m-${n}`, titulo: `Lección ${n}`, abierta: HECHA, completada: HECHA, segundos: 1200, esperado: 1200, repaso: { bien: 5, total: 5 },
  practica: { primera: 90, mejor: 95, intentos: 1, segundos: 300 }, errores: 0, ...x,
});
const materia = (lecciones: LeccionVista[], x: Partial<MateriaVista> = {}): MateriaVista => ({
  id: "m", titulo: "Salvación", grupo: "Nivel 1", estado: "en-curso", nota: 40, hechas: lecciones.length, de: lecciones.length, lecciones,
  conPracticas: true, practicaFinal: null, versiculo: false, minis: null, breve: null, examen: { intentos: 0, mejor: null }, ...x,
});
const estudio = { semanas: [], dias: [], metaSemanal: 120, racha: 3, diasActivos30: 9, minutos30: 300, minutosTotal: 900 };
const avance = (materias: MateriaVista[], porLeccion: { segundos: number; esperado: number; medidas: number } | null = null) =>
  miAvanceDe({ estudio, materias, dificultades: dificultadesDe(materias), ultimas: [], fila: { tabla: { porLeccion } } });

test("lo que conviene reforzar lleva razones que el alumno puede atender, nunca solo el tiempo", () => {
  assert.deepEqual(motivosReforzar(leccion(1)), []);
  assert.deepEqual(motivosReforzar(leccion(1, { segundos: 9000 })), []);
  assert.deepEqual(motivosReforzar(leccion(1, { errores: 2, repaso: { bien: 1, total: 4 }, practica: { primera: 40, mejor: 55, intentos: 3, segundos: 100 } })), [
    { tipo: "practica", mejor: 55, intentos: 3 }, { tipo: "errores", n: 2 }, { tipo: "repaso", bien: 1, total: 4 },
  ]);
});

test("se dicen pocas, de la que más cuesta a la que menos", () => {
  const m = materia([leccion(1, { errores: 2 }), leccion(2, { errores: 3, practica: { primera: 10, mejor: 30, intentos: 5, segundos: 90 } }), leccion(3, { errores: 2 }), leccion(4, { errores: 2 })]);
  const a = avance([m]);
  assert.equal(a.reforzar.length, REFORZAR_TOPE);
  assert.equal(a.reforzar[0].leccionId, "m-2");
});

test("las prácticas van por materia, y la que no tiene prácticas no sale", () => {
  const a = avance([materia([leccion(1), leccion(2, { practica: null })], { practicaFinal: { primera: 80, mejor: 88, intentos: 2, segundos: 400 } }), materia([leccion(9)], { id: "x", conPracticas: false })]);
  assert.deepEqual(Object.keys(a.practicas), ["m"]);
  assert.deepEqual(a.practicas.m.lecciones.map((l) => l.mejor), [95, null]);
  assert.equal(a.practicas.m.final, 88);
});

test("lo que tarda en una lección se dice desde dos medidas", () => {
  assert.equal(avance([], { segundos: 700, esperado: 600, medidas: 1 }).porLeccion, null);
  assert.deepEqual(avance([], { segundos: 700, esperado: 600, medidas: 2 }).porLeccion, { segundos: 700, esperado: 600 });
});
