// El vistazo de un alumno (shared/academia-vistazo.ts): qué le cuesta, qué le toca y las frases del resumen.
import { test } from "node:test";
import assert from "node:assert/strict";
import { dificultadesDe, frasesDe, muyRapida, pasoDeMateria, type DatosFrases, type LeccionVista, type MateriaVista } from "./academia-vistazo";

const HECHA = "2026-12-20T18:00:00.000Z";
const leccion = (n: number, x: Partial<LeccionVista> = {}): LeccionVista => ({
  n, id: `m-${n}`, titulo: `Lección ${n}`, abierta: HECHA, completada: HECHA, segundos: 1200, esperado: 1200, repaso: { bien: 5, total: 5 },
  practica: { primera: 90, mejor: 95, intentos: 1, segundos: 300 }, errores: 0, ...x,
});
const materia = (lecciones: LeccionVista[], x: Partial<MateriaVista> = {}): MateriaVista => ({
  id: "m", titulo: "Salvación", grupo: "Nivel 1", estado: "en-curso", nota: 40, hechas: lecciones.filter((l) => l.completada).length, de: lecciones.length, lecciones,
  conPracticas: true, practicaFinal: null, versiculo: false, minis: null, breve: null, examen: { intentos: 0, mejor: null }, ...x,
});

test("una lección que va bien no sale entre las dificultades", () => {
  assert.deepEqual(dificultadesDe([materia([leccion(1), leccion(2)])]), []);
  // tardar un poco más, o empezar flojo y mejorar, no alcanza por sí solo
  assert.deepEqual(dificultadesDe([materia([leccion(1, { segundos: 2400 }), leccion(2, { practica: { primera: 40, mejor: 90, intentos: 2, segundos: 300 } })])]), []);
});

test("las dificultades salen de la que más a la que menos, con sus razones", () => {
  const xs = dificultadesDe([
    materia([
      leccion(1, { errores: 2 }),
      leccion(2, { practica: { primera: 30, mejor: 55, intentos: 4, segundos: 300 }, errores: 3, repaso: { bien: 1, total: 5 }, segundos: 3000 }),
      leccion(3, { repaso: { bien: 2, total: 5 } }),
      leccion(4, { repaso: { bien: 0, total: 2 } }),
    ]),
  ]);
  assert.deepEqual(xs.map((x) => x.n), [2, 1, 3], "con dos respuestas del repaso todavía no se puede decir");
  assert.deepEqual(xs[0].motivos, [
    "Lleva 4 intentos y su mejor práctica es de 55", "3 errores sin reparar con el tutor", "Acertó 1 de 5 en el repaso", "Tardó 50 min (se esperan 20 min)",
  ]);
  assert.deepEqual(xs[1].motivos, ["2 errores sin reparar con el tutor"]);
  assert.equal(dificultadesDe([materia([leccion(1, { errores: 1 })])]).length, 0, "un solo error es normal");
});

test("lo de las materias que cursa va antes que lo de las aprobadas, y la lista tiene tope", () => {
  const dura = (n: number) => leccion(n, { errores: 2 });
  const xs = dificultadesDe([materia([dura(1)], { id: "a", titulo: "A", estado: "aprobada" }), materia([dura(1)], { id: "b", titulo: "B" })]);
  assert.deepEqual(xs.map((x) => x.materiaId), ["b", "a"]);
  assert.equal(dificultadesDe([materia([1, 2, 3, 4, 5, 6, 7].map(dura))]).length, 5);
});

test("lo que le toca en una materia sigue el camino para aprobar", () => {
  const sin = { completada: null, practica: null };
  assert.equal(pasoDeMateria(materia([leccion(1), leccion(2, sin)])), "Seguir con la lección 2 de 2 de Salvación: «Lección 2»");
  assert.equal(pasoDeMateria(materia([leccion(1), leccion(2, { practica: null })])), "Hacer la práctica de la lección 2 de Salvación: «Lección 2»");
  assert.equal(pasoDeMateria(materia([leccion(1, { practica: null }), leccion(2, { practica: null })])), "Hacer las 2 prácticas que le faltan de Salvación");
  assert.equal(pasoDeMateria(materia([leccion(1)])), "Hacer la práctica final de Salvación");
  const conFinal = { practicaFinal: { primera: 80, mejor: 80, intentos: 1, segundos: null } };
  assert.equal(pasoDeMateria(materia([leccion(1)], conFinal)), "Aprender el versículo de memoria de Salvación");
  assert.equal(pasoDeMateria(materia([leccion(1)], { ...conFinal, versiculo: true })), "Dar el examen final de Salvación");
  // del Nivel 2 en adelante, las mini pruebas y el escrito breve van antes: el examen no los pide, pero cuentan en la nota
  assert.equal(pasoDeMateria(materia([leccion(1)], { ...conFinal, versiculo: true, minis: { dadas: 1, de: 2 }, breve: false })), "Dar la mini prueba 2 de 2 de Salvación");
  assert.equal(pasoDeMateria(materia([leccion(1)], { ...conFinal, versiculo: true, minis: { dadas: 2, de: 2 }, breve: false })), "Entregar el escrito breve de Salvación");
  assert.equal(pasoDeMateria(materia([leccion(1)], { ...conFinal, versiculo: true, minis: { dadas: 2, de: 2 }, breve: true })), "Dar el examen final de Salvación");
  assert.equal(pasoDeMateria(materia([leccion(1, { practica: null })], { conPracticas: false, versiculo: null })), "Dar el examen final de Salvación");
  assert.equal(pasoDeMateria(materia([leccion(1)], { estado: "aprobada" })), null);
});

test("una lección terminada en menos de un tercio de lo esperado se nota", () => {
  assert.ok(muyRapida(leccion(1, { segundos: 300 })));
  assert.ok(!muyRapida(leccion(1, { segundos: 600 })));
  assert.ok(!muyRapida(leccion(1, { segundos: null })), "sin medir no se dice nada");
  assert.ok(!muyRapida(leccion(1, { segundos: 300, completada: null })), "todavía la está leyendo");
});

const base: DatosFrases = {
  lecciones: 6, aprobadas: 1, enCurso: 1, diasInscrito: 30, diasSinEstudiar: 1, metaSemanal: 120, semanas: [0, 0, 0, 0, 0, 0, 0, 40, 60, 90, 100, 70],
  porLeccion: { segundos: 1200, esperado: 1300, medidas: 5 }, rapidas: 0, listas: 0, dificultad: null,
};
const textos = (x: Partial<DatosFrases>) => frasesDe({ ...base, ...x }).map((f) => `${f.tono}: ${f.texto}`);

test("las frases del resumen: cómo estudia, cuánto tarda y qué le cuesta", () => {
  assert.deepEqual(textos({}), [
    "dato: Esta semana lleva 1 h 10 min de estudio; su meta es de 2 h.",
    "bien: Tarda 20 min por lección; se esperan 22 min.",
    "bien: No se le ve dificultad en ninguna lección.",
  ]);
  assert.ok(textos({ semanas: [...base.semanas.slice(0, -1), 130] })[0].startsWith("bien: Ya cumplió su meta de esta semana: estudió 2 h 10 min"));
  assert.equal(textos({ diasSinEstudiar: 9 })[0], "mirar: Lleva 9 días sin estudiar.");
  assert.equal(textos({ diasSinEstudiar: 20 })[0], "atender: Lleva 20 días sin estudiar.");
  assert.ok(textos({ dificultad: { leccionId: "m-3", n: 3, titulo: "La gracia", materiaId: "m", materia: "Salvación", motivos: [], peso: 5 } }).includes("mirar: Lo que más le cuesta: «La gracia» (lección 3 de Salvación)."));
});

test("las frases avisan de quien no empezó, y no dicen nada más de él", () => {
  assert.deepEqual(textos({ lecciones: 0, aprobadas: 0, diasInscrito: 12 }), ["atender: Se inscribió hace 12 días y todavía no terminó ninguna lección: necesita ayuda para empezar."]);
  assert.deepEqual(textos({ lecciones: 0, aprobadas: 0, diasInscrito: 0 }), ["dato: Se inscribió hoy: está empezando."]);
});

test("las frases dicen si tarda demasiado, si va demasiado rápido y si viene estudiando menos", () => {
  assert.ok(textos({ porLeccion: { segundos: 2600, esperado: 1300, medidas: 4 } }).some((t) => t.startsWith("mirar: Tarda 43 min por lección, bastante más")));
  assert.ok(textos({ porLeccion: { segundos: 400, esperado: 1300, medidas: 4 }, rapidas: 4 }).filter((t) => t.includes("leyendo completa") || t.includes("leído completas")).length === 1, "una sola vez");
  assert.ok(textos({ rapidas: 3 }).includes("mirar: Terminó 3 lecciones demasiado rápido: puede que no las haya leído completas."));
  assert.ok(!textos({ porLeccion: { segundos: 400, esperado: 1300, medidas: 1 } }).some((t) => t.includes("por lección")), "con una sola medida no se dice");
  const semanas = [0, 0, 0, 120, 100, 110, 90, 30, 20, 40, 10, 0];
  assert.ok(textos({ semanas, diasInscrito: 90 }).some((t) => t === "mirar: Viene estudiando menos: 25 min por semana en el último mes; antes, 1 h 45 min."));
  assert.ok(!textos({ semanas, diasInscrito: 30 }).some((t) => t.includes("Viene estudiando menos")), "recién inscrito no hay con qué comparar");
});
