import { test } from "node:test";
import assert from "node:assert/strict";
import { PESOS_NIVEL } from "./academia-base";
import { ORDEN_PARTES, metasExamen, resumenNota, type DatosNota } from "./academia-notas";

const lecciones = (hechas: number, de = 8) => Array.from({ length: de }, (_, i) => ({ completada: i < hechas }));
const examen = (intentos: number, mejor: number | null, aprobado = false) => ({ intentos, mejor, aprobado }) as unknown as DatosNota["examen"];

const base = (cambios: Partial<DatosNota> = {}): DatosNota => ({
  pesos: PESOS_NIVEL[1],
  componentes: { repasos: 85, versiculo: 0, final: 0 },
  estado: "en-curso",
  nota: null,
  examen: examen(0, null),
  versiculo: { ref: "Juan 3:16", aprendido: false, puntaje: null, intentos: 0 },
  minis: [],
  breve: null,
  via: null,
  extra: 0,
  materia: { lecciones: lecciones(2) },
  ...cambios,
});

test("en curso: lo que falta no se muestra como 0, y los puntos son lo que ya suma", () => {
  const r = resumenNota(base());
  const por = Object.fromEntries(r.partes.map((p) => [p.parte, p]));
  assert.deepEqual(Object.keys(por).sort(), ["final", "repasos", "versiculo"]);
  assert.equal(por.repasos.nota, 85);
  assert.equal(por.repasos.enAvance, true, "quedan lecciones: los repasos pueden subir");
  assert.equal(por.versiculo.nota, null);
  assert.equal(por.final.nota, null);
  assert.equal(r.puntos, 13); // 15 % de 85
  assert.deepEqual(r.falta.map((p) => p.parte), ["final", "versiculo"], "lo que más vale, primero");
  assert.equal(r.final, null);
});

test("sin ninguna lección hecha no hay nota de repasos todavía", () => {
  const r = resumenNota(base({ componentes: { repasos: 0, versiculo: 0, final: 0 }, materia: { lecciones: lecciones(0) } }));
  assert.equal(r.partes.find((p) => p.parte === "repasos")!.nota, null);
  assert.equal(r.puntos, 0);
  assert.equal(r.falta.length, 3);
});

test("el examen dado cuenta aunque no se haya aprobado, y puede subir", () => {
  const r = resumenNota(base({ componentes: { repasos: 100, versiculo: 100, final: 60 }, examen: examen(1, 60), versiculo: { ref: "x", aprendido: true, puntaje: 100, intentos: 1 }, materia: { lecciones: lecciones(8) } }));
  const final = r.partes.find((p) => p.parte === "final")!;
  assert.equal(final.nota, 60);
  assert.equal(final.enAvance, true);
  assert.equal(r.partes.find((p) => p.parte === "repasos")!.enAvance, false, "con todas las lecciones, ya no sube");
  assert.equal(r.puntos, 72); // 15 + 15 + 42
  assert.equal(r.falta.length, 0);
});

test("aprobada: la nota final del servidor y nada en avance", () => {
  // 70 % de 85 + 15 % de 80 + 15 % de 80 = 83,5 → 84
  const r = resumenNota(base({ estado: "aprobada", nota: 84, via: "cursada", componentes: { repasos: 80, versiculo: 80, final: 85 }, examen: examen(1, 85, true), materia: { lecciones: lecciones(8) } }));
  assert.equal(r.final, 84);
  assert.equal(r.explicada, true);
  assert.ok(r.partes.every((p) => !p.enAvance && p.nota != null));
  // con los puntos extra del reto de dominio, también
  assert.equal(resumenNota(base({ estado: "aprobada", nota: 88, extra: 4, via: "cursada", componentes: { repasos: 80, versiculo: 80, final: 85 } })).explicada, true);
});

test("aprobada por suficiencia, convalidada o con la nota puesta a mano: sus partes no la explican", () => {
  const comps = { repasos: 67, versiculo: 0, final: 0 };
  assert.equal(resumenNota(base({ estado: "aprobada", nota: 90, via: "suficiencia", componentes: comps })).explicada, false);
  assert.equal(resumenNota(base({ estado: "aprobada", nota: 80, via: "convalidada", componentes: {} })).explicada, false);
  assert.equal(resumenNota(base({ estado: "aprobada", nota: 84, via: "cursada", componentes: comps })).explicada, false);
  assert.equal(resumenNota(base()).explicada, true, "en curso siempre se muestran");
});

test("lo que ajustó la Administración cuenta aunque no se haya hecho", () => {
  const r = resumenNota(base({ componentes: { repasos: 85, versiculo: 90, final: 0 }, ajustes: [{ componente: "versiculo", texto: "Versículo de memoria", nota: 90, motivo: "Lo recitó en clase", fecha: "2026-12-01" }] }));
  const v = r.partes.find((p) => p.parte === "versiculo")!;
  assert.equal(v.nota, 90);
  assert.equal(v.ajustada, true);
});

test("las prácticas cuentan desde la primera que se hace (con 0 todavía faltan)", () => {
  const pesos = { ...PESOS_NIVEL[1], final: 60, practicas: 10 };
  const sin = resumenNota(base({ pesos, componentes: { repasos: 73, versiculo: 0, final: 0, practicas: 0 }, materia: { lecciones: lecciones(8) } }));
  assert.equal(sin.partes.find((p) => p.parte === "practicas")!.nota, null);
  const con = resumenNota(base({ pesos, componentes: { repasos: 73, versiculo: 0, final: 0, practicas: 64 }, materia: { lecciones: lecciones(8) } }));
  const pr = con.partes.find((p) => p.parte === "practicas")!;
  assert.equal(pr.nota, 64);
  assert.equal(pr.enAvance, true);
});

test("Nivel 2: las mini pruebas y el escrito solo cuentan cuando se dieron", () => {
  const minis = [
    { n: 1, lecciones: [1, 2], intentos: 1, mejor: 90, enCurso: false, falta: [], cerrado: null },
    { n: 2, lecciones: [3, 4], intentos: 0, mejor: null, enCurso: false, falta: [], cerrado: null },
  ];
  const r = resumenNota(base({ pesos: PESOS_NIVEL[2], componentes: { versiculo: 0, final: 0, mini: 45, escritos: 0 }, minis, breve: { entregas: 0, maxEntregas: 2, mejor: null, falta: [] } }));
  const mini = r.partes.find((p) => p.parte === "mini")!;
  assert.equal(mini.nota, 45);
  assert.equal(mini.enAvance, true, "queda una mini prueba por dar");
  assert.equal(r.partes.find((p) => p.parte === "escritos")!.nota, null);
});

test("cuánto necesito en el examen: con todo lo demás hecho, lo mínimo para aprobar y para cada medalla", () => {
  const listo = { versiculo: { ref: "x", aprendido: true, puntaje: 100, intentos: 1 }, materia: { lecciones: lecciones(8) } };
  // Nivel 1: 15 % repasos + 15 % versículo + 70 % examen. Con 100 y 100: 30 puntos ya ganados.
  const bien = metasExamen(base({ ...listo, componentes: { repasos: 100, versiculo: 100, final: 0 } }))!;
  assert.equal(bien.aprobar, 70, "el examen se aprueba con 70, aunque con menos llegara la nota");
  assert.equal(bien.plata, 78); // 30 + 54,6 = 84,6 → 85
  assert.equal(bien.oro, 93); // 30 + 65,1 = 95,1 → 95
  // con lo demás flojo, la nota pide más que el examen y el oro ya no se alcanza
  const flojo = metasExamen(base({ ...listo, componentes: { repasos: 40, versiculo: 60, final: 0 } }))!;
  assert.equal(flojo.aprobar, 78); // 15 + 54,6 = 69,6 → 70
  assert.equal(flojo.plata, 100); // 15 + 70 = 85
  assert.equal(flojo.oro, null);
});

test("cuánto necesito en el examen: no se dice mientras otra parte puede cambiar, ni en una aprobada", () => {
  assert.equal(metasExamen(base()), null, "le faltan lecciones y el versículo");
  assert.equal(metasExamen(base({ componentes: { repasos: 90, versiculo: 0, final: 0 }, materia: { lecciones: lecciones(8) } })), null, "le falta el versículo");
  assert.equal(metasExamen(base({ estado: "aprobada", nota: 90, via: "cursada", componentes: { repasos: 90, versiculo: 90, final: 90 }, materia: { lecciones: lecciones(8) } })), null);
  // el examen dado y no aprobado se puede repetir: entonces sí
  const repite = base({ componentes: { repasos: 90, versiculo: 100, final: 60 }, examen: examen(1, 60), versiculo: { ref: "x", aprendido: true, puntaje: 100, intentos: 1 }, materia: { lecciones: lecciones(8) } });
  assert.equal(metasExamen(repite)?.aprobar, 70);
});

test("la barra de la nota lleva todas las partes, con el examen al final", () => {
  assert.deepEqual([...ORDEN_PARTES].sort(), Object.keys(PESOS_NIVEL[1]).sort());
  assert.equal(ORDEN_PARTES.at(-1), "final");
});
