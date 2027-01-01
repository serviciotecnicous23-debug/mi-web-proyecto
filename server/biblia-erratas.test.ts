// Las erratas de la RV1960 del proveedor. npx tsx --test server/biblia-erratas.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { capituloRv1909Local } from "./bible";
import { corregirCapitulo, corregirVerso, ERRATAS_RV1960 } from "./biblia-erratas";

test("cada errata apunta a un versículo que existe y, ya corregida, no se vuelve a tocar", () => {
  const vistas = new Set<string>();
  for (const [donde, llega, va] of ERRATAS_RV1960) {
    const [libro, capitulo, verso] = donde.split(".").map(Number);
    assert.ok(capituloRv1909Local(libro, capitulo)?.some((v) => v.verse === verso), `${donde} no es un versículo`);
    assert.ok(!vistas.has(`${donde} ${llega}`), `${donde}: «${llega}» está dos veces`);
    vistas.add(`${donde} ${llega}`);
    const alPrincipio = llega.startsWith("^");
    const mal = alPrincipio ? llega.slice(1) : llega;
    const antes = alPrincipio ? "" : "y ";
    const bien = corregirVerso(libro, capitulo, verso, `${antes}${mal} más`);
    assert.equal(bien, `${antes}${va} más`, donde);
    assert.equal(corregirVerso(libro, capitulo, verso, bien), bien, `${donde}: si el proveedor lo arregla, se estropea`);
  }
});

test("solo cambia la palabra entera y solo en su versículo", () => {
  assert.equal(corregirVerso(40, 13, 1, "se sentó unto al mar."), "se sentó junto al mar.");
  assert.equal(corregirVerso(40, 13, 1, "se sentó junto al mar."), "se sentó junto al mar.");
  assert.equal(corregirVerso(40, 1, 5, "y Obed a Isa."), "y Obed a Isaí.");
  assert.equal(corregirVerso(40, 1, 5, "el profeta Isaías"), "el profeta Isaías");
  assert.equal(corregirVerso(40, 1, 6, "y Obed a Isa."), "y Obed a Isa.");
});

test("la mayúscula que falta al principio de 2 Crónicas 31:3, y solo al principio", () => {
  assert.equal(corregirVerso(14, 31, 3, "el rey contribuyó de su propia hacienda"), "El rey contribuyó de su propia hacienda");
  assert.equal(corregirVerso(14, 31, 3, "El rey contribuyó, y como el rey, el pueblo"), "El rey contribuyó, y como el rey, el pueblo");
  assert.equal(corregirVerso(14, 31, 4, "el rey mandó"), "el rey mandó");
});

test("los signos y las marcas del formato original", () => {
  assert.equal(corregirVerso(14, 36, 1, "en lugar de su padre en Jerusalén ."), "en lugar de su padre en Jerusalén.");
  assert.equal(corregirVerso(43, 12, 13, "¡Hosanna!¡Bendito el que viene"), "¡Hosanna! ¡Bendito el que viene");
  assert.equal(corregirVerso(1, 49, 7, "fue dura.Yo los apartaré"), "fue dura. Yo los apartaré");
  assert.equal(corregirVerso(30, 5, 6, "en Bet=el quien"), "en Bet-el quien");
  assert.equal(corregirVerso(44, 1, 20, "y: |par Tome otro"), "y: Tome otro");
  assert.equal(corregirVerso(60, 2, 6, "no será avergonzado.|"), "no será avergonzado.");
  assert.equal(corregirVerso(1, 3, 1, "¿Conque Dios os ha dicho: No comáis?"), "¿Conque Dios os ha dicho: No comáis?");
});

test("las tildes antiguas, en cualquier versículo", () => {
  assert.equal(corregirVerso(2, 16, 29, "Jehová os dió el día de reposo"), "Jehová os dio el día de reposo");
  assert.equal(corregirVerso(40, 8, 8, "solamente dí la palabra"), "solamente di la palabra");
  assert.equal(corregirVerso(14, 34, 7, "destruído los altares; las casas destruídas; el oído, la huida"), "destruido los altares; las casas destruidas; el oído, la huida");
  assert.equal(corregirVerso(1, 1, 1, "El día, diálogo, fueron y oíd"), "El día, diálogo, fueron y oíd");
  // «constructor» es una palabra del versículo, no la propiedad de un objeto de JavaScript.
  assert.equal(corregirVerso(58, 11, 10, "cuyo arquitecto y constructor es Dios."), "cuyo arquitecto y constructor es Dios.");
});

test("un versículo que llega sin texto sale de la RV1909 y lo dice; las otras versiones no se tocan", () => {
  const hechos7 = () => capituloRv1909Local(44, 7);
  const versos = [{ verse: 42, text: "Y Dios se apartó" }, { verse: 43, text: "undefined" }];
  const [v42, v43] = corregirCapitulo("rv1960", 44, 7, versos, hechos7);
  assert.equal(v42.text, "Y Dios se apartó");
  assert.equal(v43.text, `${hechos7()!.find((v) => v.verse === 43)!.text} (Reina-Valera 1909)`);
  assert.deepEqual(corregirCapitulo("rv1960", 44, 7, versos, () => null).map((v) => v.verse), [42], "sin la RV1909, no se muestra «undefined»");
  assert.equal(corregirCapitulo("ntv", 44, 7, versos, hechos7), versos);
});
