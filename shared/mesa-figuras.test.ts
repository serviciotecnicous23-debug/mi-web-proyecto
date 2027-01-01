import test from "node:test";
import assert from "node:assert/strict";
import { NOMBRES_BOT, nombreDeBot } from "./mesa";
import { NARRADORES } from "./mesa/caminos";
import { FIGURAS, IDS_FIGURA, esDeElla, esFigura, figuraDeBot, figuraDeNarrador, figurasDeMesa } from "./mesa/figuras";

const DE_ELLA = new Set(["moza", "mujer1", "mujer2", "anciana", "nina"]);
const ELLAS = new Set(["Débora", "Rut", "Ana", "Miriam", "Ester", "Lidia"]);
const NARRAN = new Set("acsa ana debora elisabet ester lidia maria-betania marta miriam noa noemi priscila rahab raquel rut saba sara".split(" "));

test("cada compañero de la computadora lleva una figura que va con su nombre", () => {
  for (const n of NOMBRES_BOT) assert.equal(DE_ELLA.has(figuraDeBot(n)!.de), ELLAS.has(n), n);
});
test("quien cuenta la historia también: Jacob es un hombre y Noemí, una mujer", () => {
  for (const id of Object.keys(NARRADORES)) assert.equal(DE_ELLA.has(figuraDeNarrador(id)!.de), NARRAN.has(id), id);
});
test("las que se eligen: tantas de hombre como de mujer, todas distintas", () => {
  const l = Object.values(FIGURAS);
  assert.equal(l.filter((f) => f.es === "h").length, l.filter((f) => f.es === "m").length);
  assert.ok(l.every((f) => DE_ELLA.has(f.de) === (f.es === "m")));
  assert.equal(new Set(l.map((f) => `${f.de}/${f.tocado ?? ""}`)).size, IDS_FIGURA.length);
  assert.ok(esFigura("trenza") && !esFigura("toString") && !esFigura("rey") && !esFigura(3) && !esFigura(null));
});
test("en la mesa nadie se repite, se respeta lo elegido y lo demás sale del nombre", () => {
  const f = figurasDeMesa([{ nombre: "Tú", figura: "barba" }, { nombre: nombreDeBot(4), bot: true }, { nombre: nombreDeBot(5), bot: true }, { nombre: "Jacob 🤖", bot: true, narra: "jacob" }]);
  assert.equal(f[0].de, "hombre2");
  assert.equal(new Set(f.map((x) => `${x.de}/${x.tocado ?? ""}`)).size, 4);
  assert.deepEqual(f.map((x) => DE_ELLA.has(x.de)), [false, false, true, false]);
  for (let k = 0; k < NOMBRES_BOT.length; k++) {
    const g = figurasDeMesa([{ nombre: "Tú" }, ...[0, 1, 2, 3, 4].map((i) => ({ nombre: nombreDeBot(k + i), bot: true }))]);
    assert.equal(new Set(g.map((x) => `${x.de}/${x.tocado ?? ""}`)).size, 6, `desde ${k}`);
  }
  // en un solo teléfono: los nombres que se escriben
  assert.deepEqual(figurasDeMesa(["Marta", "Luis", "María José", "Ester", "Elías", "Hna. Raquel"].map((nombre) => ({ nombre }))).map((x) => DE_ELLA.has(x.de)), [true, false, true, true, false, true]);
});
test("el nombre: con tildes, con título y los que engañan", () => {
  for (const n of ["Ana", "Noemí", "Hermana Ruth", "Inés", "Belén", "Sofía"]) assert.ok(esDeElla(n), n);
  for (const n of ["Jacob", "Tú", "José María", "Luca", "Josué", "Pastor Luis", "Jugador 2", ""]) assert.ok(!esDeElla(n), n);
});
