import { test } from "node:test";
import assert from "node:assert/strict";
import { tramoDe } from "./tramos";

const pinta = (texto: string, r: string) => {
  const t = tramoDe(texto, r);
  return t && texto.slice(...t);
};
const VINETAS = ["Dios creó los cielos y la tierra.", "El hombre fue hecho a su imagen.", "El pecado entró por la desobediencia."];

test("un resaltado dentro de un texto pinta justo lo que se seleccionó", () => {
  assert.equal(pinta(VINETAS[0], "los cielos"), "los cielos");
  assert.equal(pinta(VINETAS[1], "los cielos"), null);
  assert.equal(pinta("Paso ", "Paso"), "Paso"); // (los textos de los esquemas terminan en un espacio)
});

test("una selección de varias viñetas pinta en cada una su parte, y nada más", () => {
  const r = "los cielos y la tierra.\nEl hombre fue hecho a su imagen.\nEl pecado entró";
  assert.deepEqual(VINETAS.map((v) => pinta(v, r)), ["los cielos y la tierra.", VINETAS[1], "El pecado entró"]);
  assert.equal(pinta("Otra viñeta que no se seleccionó.", r), null);
  // un renglón corto del medio no pinta esas letras donde no se seleccionaron
  assert.equal(pinta("La fe viene por el oír.", "Gracia\nLa fe\nObras"), null);
  assert.equal(pinta("La fe ", "Gracia\nLa fe\nObras"), "La fe");
});

test("los que se guardaron pegados (antes del 28-dic) se pintan si coinciden de sobra", () => {
  const pegado = VINETAS.join("");
  assert.deepEqual(VINETAS.map((v) => pinta(v, pegado)), VINETAS);
  const conEspacio = `cielos y la tierra. ${VINETAS[1]} El pecado entró por la`;
  assert.deepEqual(VINETAS.map((v) => pinta(v, conEspacio)), [null, VINETAS[1], "El pecado entró por la"]); // (19 letras no alcanzan)
  assert.equal(pinta("Cristo", "En Cristo somos una nueva criatura"), null);
});
