// npx tsx --test shared/libros-lenguas.test.ts
// Una cita escrita a mano en el cuaderno se reconoce en todas las lenguas de la web, y en español sigue igual que siempre.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { bibleBookLabel } from "./bible";
import { BIBLE_BOOKS } from "./libros-biblia";
import { citaEscrita, citasDeNota, bloque, trozosDe } from "./cuaderno";

const DIR = path.join(import.meta.dirname, "../client/src/idioma/catalogos");
const lenguas = fs.readdirSync(DIR).filter((n) => n.endsWith(".sitio.json")).map((n) => n.split(".")[0]);
const catalogo = (l: string): Record<string, string> => ["sitio", "academia"].reduce((c, p) => ({ ...c, ...JSON.parse(fs.readFileSync(path.join(DIR, `${l}.${p}.json`), "utf8")) }), {});
const enlaces = (t: string) => trozosDe(t).filter((z) => z.cita).map((z) => [z.t, z.cita!.libro, z.cita!.capitulo, z.cita!.desde, z.cita!.hasta]);

test("los 66 libros, con el nombre que muestra cada lengua", () => {
  assert.ok(lenguas.length >= 6);
  const mal: string[] = [];
  for (const l of lenguas) {
    const c = catalogo(l);
    for (const libro of BIBLE_BOOKS) {
      const nombre = c[bibleBookLabel(libro)] ?? c[libro];
      if (!nombre) mal.push(`${l}: falta ${libro}`);
      else if (citaEscrita(`${nombre} 1:1-2`)?.libro !== libro) mal.push(`${l}: «${nombre} 1:1-2» no es ${libro}`);
      else if (enlaces(`Lee ${nombre} 1:1.`)[0]?.[1] !== libro) mal.push(`${l}: «Lee ${nombre} 1:1.» no se vuelve enlace`);
    }
  }
  assert.deepEqual(mal, []);
});

test("los ejemplos que da la página en cada lengua se vuelven enlace", () => {
  for (const l of lenguas) {
    const frase = catalogo(l)["Escribe una cita como Juan 3:16 y se vuelve un enlace a la Biblia."];
    assert.deepEqual(enlaces(frase).map((e) => e.slice(1)), [["Juan", 3, 16, 16]], `${l}: ${frase}`);
  }
});

test("con coma, con punto y con nombres de varias palabras", () => {
  assert.deepEqual(enlaces("Lies 1. Korinther 13,4-7 und Johannes 3,16."), [["1. Korinther 13,4-7", "1 Corintios", 13, 4, 7], ["Johannes 3,16", "Juan", 3, 16, 16]]);
  assert.deepEqual(enlaces("In 5. Mose 6,4 steht es, auch in 1 Mose 1,1."), [["5. Mose 6,4", "Deuteronomio", 6, 4, 4], ["1 Mose 1,1", "Genesis", 1, 1, 1]]);
  assert.deepEqual(enlaces("Song of Solomon 2:4 and Psalm 23:1"), [["Song of Solomon 2:4", "Cantares", 2, 4, 4], ["Psalm 23:1", "Salmos", 23, 1, 1]]);
  assert.equal(citaEscrita("1. Johannes 5,11–13")?.libro, "1 Juan");
  assert.equal(citaEscrita("ESAIE 53:5")?.libro, "Isaias");
});

test("en español, igual que antes: el número de una lista no es parte del libro y una palabra cualquiera no es una cita", () => {
  assert.deepEqual(enlaces("1. Juan 3:16"), [["Juan 3:16", "Juan", 3, 16, 16]]);
  assert.deepEqual(enlaces("La carta de Juan 3:16 y el libro de 1 Juan 5:11-13"), [["Juan 3:16", "Juan", 3, 16, 16], ["1 Juan 5:11-13", "1 Juan", 5, 11, 13]]);
  assert.deepEqual(enlaces("Es este 3:16, a las 4:30, en la clase 3:2; mide 1,80 y pesa 3,5"), []);
  assert.deepEqual(enlaces("Juan 3, 16 y Marcos 5"), []);
  assert.deepEqual(enlaces("Juan 3,16"), [["Juan 3,16", "Juan", 3, 16, 16]]);
});

test("la nota guarda la cita con el nombre de siempre, para encontrarla desde la Biblia", () => {
  assert.deepEqual(citasDeNota([bloque("texto", "John 3:16 / Jan 3:16"), bloque("versiculo", "", { ref: "Romains 8:28" })]).map((c) => c.libro), ["Juan", "Romanos"]);
});
