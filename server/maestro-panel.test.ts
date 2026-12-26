/** El panel del maestro: qué clases le tocan, programar varias semanas y lo que se acepta (shared y server/maestro-panel.ts). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { AnuncioNuevo, ClasesNuevas } from "./maestro-panel";
import { cadaSemana, esAhora, repartirClases, titulosSeguidos, type ClaseMaestro } from "@shared/maestro-panel";

const AHORA = Date.parse("2026-12-26T19:00:00Z");
const clase = (id: number, horas: number, x: Partial<ClaseMaestro> = {}): ClaseMaestro => ({ id, courseId: 1, curso: "Homilética", titulo: `Clase ${id}`, fecha: new Date(AHORA + horas * 3_600_000).toISOString(), minutos: 60, enlace: null, dada: false, lista: false, alumnos: 5, ...x });

test("la clase de ahora va primero y las que pasaron sin lista se recuerdan, la más reciente antes", () => {
  const { vienen, sinLista } = repartirClases([clase(5, 48), clase(4, -0.5), clase(3, -26), clase(2, -50), clase(1, -80, { lista: true }), clase(6, -90, { alumnos: 0 }), clase(7, 3, { dada: true })], AHORA);
  assert.deepEqual(vienen.map((c) => c.id), [4, 5]);
  assert.deepEqual(sinLista.map((c) => c.id), [7, 3, 2]);
});

test("se entra desde media hora antes y hasta que termina", () => {
  assert.equal(esAhora(clase(1, 0.6), AHORA), false);
  assert.equal(esAhora(clase(1, 0.4), AHORA), true);
  assert.equal(esAhora(clase(1, -0.9), AHORA), true);
  assert.equal(esAhora(clase(1, -1.1), AHORA), false);
  assert.equal(esAhora(clase(1, -1.1, { minutos: 90 }), AHORA), true);
});

test("varias semanas: el título sigue la cuenta y la hora no se corre", () => {
  assert.deepEqual(titulosSeguidos(" Clase 9 ", 3), ["Clase 9", "Clase 10", "Clase 11"]);
  assert.deepEqual(titulosSeguidos("Homilética", 2), ["Homilética 1", "Homilética 2"]);
  assert.deepEqual(titulosSeguidos("Homilética", 1), ["Homilética"]);
  const fechas = cadaSemana("2027-03-07T19:00", 3).map((x) => new Date(x));
  assert.equal(fechas.length, 3);
  for (const d of fechas) assert.deepEqual([d.getDay(), d.getHours(), d.getMinutes()], [0, 19, 0]);
  assert.deepEqual(fechas.map((d) => d.getDate()), [7, 14, 21]);
});

test("lo que se acepta al programar y al anunciar", () => {
  const bien = { titulo: "Clase 1", fechas: ["2027-01-08T01:00:00.000Z"], minutos: 60, enlace: "", avisar: true };
  assert.deepEqual(ClasesNuevas.parse(bien), { ...bien, detalle: null, enlace: null, plataforma: "otro" });
  for (const mal of [{ titulo: " " }, { fechas: [] }, { fechas: ["mañana"] }, { fechas: Array(17).fill(bien.fechas[0]) }, { minutos: 1 }, { enlace: "javascript:alert(1)" }, { enlace: "zoom.us/j/1" }]) assert.equal(ClasesNuevas.safeParse({ ...bien, ...mal }).success, false, JSON.stringify(mal));
  assert.equal(AnuncioNuevo.safeParse({ titulo: "Hola", texto: "" }).success, false);
  assert.deepEqual(AnuncioNuevo.parse({ titulo: "Hola", texto: "Nos vemos" }), { titulo: "Hola", texto: "Nos vemos", fijo: false, avisar: false });
});

test("un maestro solo toca sus cursos", () => {
  const maestro = readFileSync(new URL("./maestro-panel.ts", import.meta.url), "utf8");
  assert.equal([...maestro.matchAll(/app\.post\(/g)].length, [...maestro.matchAll(/const curso = await suCurso\(req\);\s+if \(!curso\) return res\.sendStatus\(403\);/g)].length);
  assert.match(maestro, /curso\.teacherId === req\.user!\.id/);
  const cursos = readFileSync(new URL("./cursos-panel.ts", import.meta.url), "utf8");
  assert.match(cursos, /c\.teacher_id = \$1 GROUP BY c\.id`, \[administra\(req\) \? null : req\.user!\.id\]/);
  assert.match(cursos, /if \(!administra\(req\) && curso\?\.teacherId !== req\.user!\.id\) return res\.sendStatus\(403\);/);
});
