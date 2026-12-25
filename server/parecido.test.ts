// Pruebas de la búsqueda en la base sin importar tildes: npx tsx --test server/parecido.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { PgDialect, pgTable, text } from "drizzle-orm/pg-core";
import { normalizar } from "@shared/buscar-texto";
import { llano, parecido, patronLlano } from "./parecido";

/** Lo que hace translate(lower(x), con, sin) en Postgres, con las letras que lleva la consulta. */
function comoPostgres(columna: string, valor: string): string {
  const [, con, sin] = /translate\(lower\(.*?\), '([^']*)', '([^']*)'\)/.exec(llano(columna))!;
  assert.equal(con.length, sin.length, "cada letra con tilde tiene la suya sin tilde");
  return [...valor.toLowerCase()].map((c) => (con.includes(c) ? sin[con.indexOf(c)] : c)).join("");
}

test("la base y la pantalla quitan las mismas tildes", () => {
  for (const t of ["José Núñez", "ORACIÓN", "Pingüino", "Educação cristã", "Ângela Conceição", "Éxodo", "São João"]) {
    assert.equal(comoPostgres("u.display_name", t), normalizar(t), t);
  }
});

test("lo buscado va sin tildes y con los comodines tal cual", () => {
  assert.equal(patronLlano("José"), "%jose%");
  assert.equal(patronLlano("ana_m"), "%ana\\_m%");
  assert.equal(patronLlano("100%"), "%100\\%%");
});

test("la consulta de drizzle lleva lo buscado como parámetro, nunca dentro del texto", () => {
  const t = pgTable("sermones", { titulo: text("titulo") });
  const { sql, params } = new PgDialect().sqlToQuery(parecido(t.titulo, "Oración'; DROP TABLE x"));
  assert.match(sql, /translate\(lower\("sermones"\."titulo"\), '[^']+', '[^']+'\) LIKE \$1/);
  assert.deepEqual(params, ["%oracion'; drop table x%"]);
});
