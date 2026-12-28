// La base de datos la crea y la completa el propio servidor al encenderse (server/ensure-schema.ts). Desde el 28-dic-2026
// la publicación ya no corre `drizzle-kit push` (render.yaml), así que una tabla o una columna nueva de shared/schema.ts
// que no esté también en el SQL del arranque no existiría en vivo. Esta prueba lo dice antes de publicar.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { is } from "drizzle-orm";
import { getTableConfig, PgTable } from "drizzle-orm/pg-core";
import * as esquema from "@shared/schema";

const DIR = import.meta.dirname;
const fuentes = (dir: string): { archivo: string; texto: string }[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return fuentes(p);
    return /\.ts$/.test(e.name) && !/\.test\.ts$/.test(e.name) ? [{ archivo: e.name, texto: fs.readFileSync(p, "utf8") }] : [];
  });
const FUENTES = fuentes(DIR);
const SQL = FUENTES.map((f) => f.texto).join("\n").replace(/--[^\n]*/g, "");

/** Lo que va entre el paréntesis que se abre en `i` y el que lo cierra. */
function entreParentesis(texto: string, i: number): string {
  let hondo = 0;
  for (let j = i; j < texto.length; j++) {
    if (texto[j] === "(") hondo++;
    else if (texto[j] === ")" && --hondo === 0) return texto.slice(i + 1, j);
  }
  return texto.slice(i + 1);
}

/** Las columnas que el SQL del arranque le da a cada tabla: las de su CREATE TABLE y las de cada ALTER TABLE. */
export function columnasDelArranque(sql: string): Map<string, Set<string>> {
  const por = new Map<string, Set<string>>();
  const de = (t: string) => por.get(t) ?? por.set(t, new Set()).get(t)!;
  for (const m of sql.matchAll(/CREATE TABLE IF NOT EXISTS\s+"?(\w+)"?\s*\(/gi)) {
    let hondo = 0, parte = "";
    const partes: string[] = [];
    for (const c of entreParentesis(sql, m.index! + m[0].length - 1)) {
      if (c === "(") hondo++;
      if (c === ")") hondo--;
      if (c === "," && hondo === 0) { partes.push(parte); parte = ""; } else parte += c;
    }
    for (const p of [...partes, parte]) {
      const nombre = /^\s*"?(\w+)"?/.exec(p)?.[1];
      if (nombre && !/^(primary|unique|foreign|constraint|check|exclude)$/i.test(nombre)) de(m[1]).add(nombre);
    }
  }
  for (const m of sql.matchAll(/ALTER TABLE\s+(?:IF EXISTS\s+)?"?(\w+)"?([^;`]*)/gi)) {
    for (const c of m[2].matchAll(/ADD COLUMN IF NOT EXISTS\s+"?(\w+)"?/gi)) de(m[1]).add(c[1]);
  }
  return por;
}

const tablas = Object.values(esquema).filter((v): v is PgTable => !!v && typeof v === "object" && is(v, PgTable)).map((t) => getTableConfig(t));

test("cada tabla y cada columna de shared/schema.ts está en el SQL del arranque", () => {
  const hay = columnasDelArranque(SQL);
  assert.ok(tablas.length > 90, `se leyeron ${tablas.length} tablas`);
  const faltan = tablas.flatMap((t) => (hay.has(t.name) ? t.columns.filter((c) => !hay.get(t.name)!.has(c.name)).map((c) => `${t.name}.${c.name}`) : [`${t.name} (la tabla entera)`]));
  assert.deepEqual(faltan, [], "agrégalas en server/ensure-schema.ts con CREATE TABLE IF NOT EXISTS o ALTER TABLE … ADD COLUMN IF NOT EXISTS");
});

test("cada índice con nombre de shared/schema.ts está en el SQL del arranque", () => {
  const faltan = tablas.flatMap((t) => t.indexes.map((i) => i.config.name).filter((n): n is string => !!n && !new RegExp(`INDEX IF NOT EXISTS\\s+"?${n}"?\\b`, "i").test(SQL)).map((n) => `${t.name}: ${n}`));
  assert.deepEqual(faltan, []);
});

test("el SQL con tablas de cada archivo del servidor se corre de verdad", () => {
  const arranque = FUENTES.find((f) => f.archivo === "ensure-schema.ts")!.texto;
  // se corre si lo pide el arranque o su propio archivo, o si va dentro de otro que sí se corre (`${OTRO_SQL}`)
  const seCorre = (n: string, suyo: string) => arranque.includes(`pool.query(${n})`) || suyo.includes(`pool.query(${n})`) || FUENTES.some((f) => f.texto.includes(`\${${n}}`));
  const sueltos = FUENTES.filter((f) => f.archivo !== "ensure-schema.ts").flatMap((f) =>
    [...f.texto.matchAll(/const (\w+) = `([^`]*)`/g)].filter((m) => /CREATE TABLE IF NOT EXISTS/i.test(m[2]) && !seCorre(m[1], f.texto)).map((m) => `${f.archivo}: ${m[1]}`));
  assert.deepEqual(sueltos, []);
});

test("la publicación no toca la base: `drizzle-kit push` borraría las tablas que crea el servidor", () => {
  const raiz = path.join(DIR, "..");
  for (const f of ["render.yaml", "package.json"]) {
    const activo = fs.readFileSync(path.join(raiz, f), "utf8").split(/\r?\n/).filter((l) => !/^\s*#/.test(l)).join("\n");
    assert.doesNotMatch(activo, /drizzle-kit[^\n"]*\bpush\b/, f);
  }
});

test("el lector del SQL entiende tipos con paréntesis, claves de varias columnas y columnas agregadas después", () => {
  const c = columnasDelArranque(`CREATE TABLE IF NOT EXISTS una (id serial PRIMARY KEY, precio numeric(10, 2) DEFAULT 0, "dia" date, PRIMARY KEY (id, dia), UNIQUE (dia));
    ALTER TABLE una ADD COLUMN IF NOT EXISTS nota text, ADD COLUMN IF NOT EXISTS otra text;`);
  assert.deepEqual([...c.get("una")!], ["id", "precio", "dia", "nota", "otra"]);
});
