// npx tsx --test shared/idioma-catalogos.test.ts
// Los catálogos de client/src/idioma/catalogos (ver docs/idiomas.md): cada uno es de una lengua y una parte
// conocidas, y cada traducción conserva los huecos de su texto ({0}, {1}…), sin vacíos ni saltos de línea. Si no, el
// traductor de la página pondría una frase rota.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Traductor } from "../client/src/idioma/traductor";
import { confirmaEliminar } from "../client/src/lib/palabra-eliminar";
import { ARCOS } from "./capitulos";
import { IDIOMAS, IDIOMA_ORIGINAL } from "./idioma";
import { expresionDe, problemaDe } from "./idioma-texto";
import { ARTICULOS } from "./mercado";

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "../client/src/idioma/catalogos");
const PARTES = ["sitio", "academia", "juego", "juego-banco"];
const archivos = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((n) => n.endsWith(".json")) : [];
const partesDe = (n: string) => n.match(/^([a-z]+)\.(.+)\.json$/);

test("cada catálogo es de una lengua y una parte conocidas", () => {
  for (const n of archivos) {
    const m = partesDe(n);
    assert.ok(m, `${n}: el nombre va como <lengua>.<parte>.json`);
    assert.ok(m[1] !== IDIOMA_ORIGINAL && IDIOMAS.some((i) => i.codigo === m[1]), `${n}: lengua desconocida`);
    assert.ok(PARTES.includes(m[2]), `${n}: parte desconocida`);
  }
});

test("toda lengua con catálogo tiene el del sitio (sin él no sale en la lista de idiomas)", () => {
  const lenguas = new Set(archivos.map((n) => partesDe(n)?.[1]).filter(Boolean));
  for (const l of lenguas) assert.ok(archivos.includes(`${l}.sitio.json`), `${l}: falta ${l}.sitio.json`);
});

test("toda lengua tiene los juegos y sus bancos de preguntas, con todo lo que está en inglés", () => {
  const claves = (n: string) => new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(DIR, n), "utf8"))));
  for (const p of ["juego", "juego-banco"]) {
    const en = claves(`en.${p}.json`);
    for (const n of archivos.filter((a) => a.endsWith(".sitio.json"))) {
      const l = n.split(".")[0], suyas = claves(`${l}.${p}.json`);
      assert.deepEqual([...en].filter((k) => !suyas.has(k)).slice(0, 10), [], `${l}.${p}: le falta lo que está en inglés`);
    }
  }
});

test("cada traducción conserva los huecos y no trae vacíos ni saltos de línea", () => {
  const malas: string[] = [];
  for (const n of archivos) {
    const cat: Record<string, unknown> = JSON.parse(fs.readFileSync(path.join(DIR, n), "utf8"));
    for (const [es, otra] of Object.entries(cat)) {
      const p = typeof otra === "string" ? problemaDe(es, otra) : "no es texto";
      if (p) malas.push(`${n}: ${p}: ${es}`);
      if (/\{\d+\}/.test(es)) assert.doesNotThrow(() => expresionDe(es), `${n}: ${es}`);
    }
  }
  assert.deepEqual(malas.slice(0, 20), []);
});

test("lo que el juego arma con un nombre en medio sale en todas las lenguas: las prendas y la historia de cada temporada", () => {
  const frases = [
    ...ARTICULOS.flatMap((a) => [a.nombre, a.detalle]),
    ...ARCOS.flatMap((a) =>
      a.capitulos.flatMap((c) => [
        `Esta semana toda Jerusalén se une para ${c.tarea}. ¡Cada deber cuenta!`,
        `Para ${c.tarea}, la ciudad ya lleva 120 de 1.400 ${c.unidad[1]}. ¡Hoy es el último día!`,
        `La anunciadora de Sion: «${c.verso.text}» (${c.verso.ref})`,
      ]),
    ),
  ];
  for (const n of archivos.filter((a) => a.endsWith(".juego.json"))) {
    const cat: Record<string, string> = JSON.parse(fs.readFileSync(path.join(DIR, n), "utf8"));
    const t = new Traductor();
    t.lengua = n.split(".")[0];
    t.cargar(cat, true);
    assert.deepEqual(frases.filter((x) => t.traducir(x) === x && cat[x] !== x), [], `${n}: salen en español`);
  }
});

test("cada lengua pide para eliminar la cuenta una palabra que el botón acepta", () => {
  for (const n of archivos.filter((a) => a.endsWith(".sitio.json"))) {
    const cat: Record<string, string> = JSON.parse(fs.readFileSync(path.join(DIR, n), "utf8"));
    for (const es of ["Escribe ELIMINAR para confirmar", "Escribe ELIMINAR para confirmar."]) {
      const palabra = cat[es]?.match(/\p{Lu}{4,}/u)?.[0] ?? "";
      assert.ok(confirmaEliminar(palabra), `${n}: «${cat[es]}»`);
    }
  }
  for (const si of ["eliminar", " Delete ", "«LÖSCHEN»", "löschen", "efase"]) assert.ok(confirmaEliminar(si), si);
  for (const no of ["", "sí", "eliminar mi cuenta", "borrar"]) assert.ok(!confirmaEliminar(no), no);
});

test("problemaDe ve los huecos cambiados, los vacíos y los saltos de línea", () => {
  assert.equal(problemaDe("Tienes {0} materias", "You have {0} courses"), null);
  assert.equal(problemaDe("{0} de {1}", "{1} of {0}"), null);
  assert.match(problemaDe("Tienes {0} materias", "You have courses") ?? "", /huecos/);
  assert.match(problemaDe("Hola", "  ") ?? "", /vacía/);
  assert.match(problemaDe("Hola", "Hi\nthere") ?? "", /salto/);
});
