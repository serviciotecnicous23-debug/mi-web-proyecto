// npx tsx --test server/academia-recursos.test.ts
// Los recursos de estudio: qué video es de YouTube, cuántos hay de cada tipo y cuáles van primero para cada alumno.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cuentaPorTipo, recursosParaAhora, videoDeYoutube, type RecursoListado } from "@shared/academia-recursos";
import { recursosDeLaAcademia } from "./academia-recursos";

const r = (materia: string, n: number | null, video: string, tipo: RecursoListado["tipo"] = "video"): RecursoListado => ({
  tipo,
  titulo: `${materia} ${n ?? "plan"} ${video}`,
  fuente: "Fuente",
  url: tipo === "video" ? `https://www.youtube.com/watch?v=${video.padEnd(11, "0")}` : `/biblioteca?libro=${video}`,
  minutos: 6,
  materia: { id: materia, titulo: materia, lugar: "Nivel 1", nivel: 1 },
  leccion: n ? { id: `${materia}-${n}`, n, titulo: `Lección ${n}` } : null,
});

test("el video de YouTube se reconoce en sus formas de siempre; lo demás no", () => {
  for (const u of ["https://www.youtube.com/watch?v=OU16-2Sg_CQ", "https://youtu.be/OU16-2Sg_CQ?t=10", "https://www.youtube.com/watch?list=PL1&v=OU16-2Sg_CQ", "https://www.youtube-nocookie.com/embed/OU16-2Sg_CQ"])
    assert.equal(videoDeYoutube(u), "OU16-2Sg_CQ", u);
  for (const u of [null, "/biblioteca?libro=Juan&cap=1", "https://bibleproject.com/videos/x", "https://www.youtube.com/playlist?list=PL1", "https://malo.com/watch?v=OU16-2Sg_CQ"]) assert.equal(videoDeYoutube(u), null, String(u));
});

test("se cuentan solo los tipos que hay, en el orden de la página", () => {
  assert.deepEqual(cuentaPorTipo([r("a", 1, "x", "guia"), r("a", 1, "y"), r("a", 2, "z")]), [{ tipo: "video", n: 2 }, { tipo: "guia", n: 1 }]);
});

test("primero, los de la lección que toca; después los que siguen, y nada de lo que ya pasó", () => {
  const todos = [r("a", 1, "a1"), r("a", 2, "a2"), r("a", 3, "a3"), r("a", null, "aplan"), r("b", 1, "b1"), r("b", 2, "b2")];
  assert.deepEqual(recursosParaAhora(todos, [{ id: "a", leccion: 2 }]).map((x) => x.titulo.split(" ")[1]), ["2", "3", "plan"]);
  // con dos materias, la primera deja lugar a la otra y no se repite un mismo video
  const largos = [1, 2, 3, 4, 5, 6, 7].map((n) => r("a", n, `a${n}`));
  const dos = recursosParaAhora([...largos, r("b", 1, "b1"), r("b", 2, "a2")], [{ id: "a", leccion: 1 }, { id: "b", leccion: 1 }]);
  assert.deepEqual(dos.map((x) => `${x.materia.id}${x.leccion!.n}`), ["a1", "a2", "a3", "a4", "b1"]);
  assert.deepEqual(recursosParaAhora(todos, []), []);
});

test("todos los recursos de la academia tienen lo que la página necesita", () => {
  const todos = recursosDeLaAcademia();
  assert.ok(todos.length > 500);
  for (const x of todos) {
    assert.ok(x.titulo && x.fuente && x.materia.id, JSON.stringify(x));
    if (x.url) assert.match(x.url, /^(\/|https:\/\/)/, x.titulo);
    // un enlace de YouTube que no se reconoce no tendría miniatura ni se vería en la página
    if (x.tipo === "video" && x.url?.includes("youtu")) assert.ok(videoDeYoutube(x.url), x.url);
  }
});
