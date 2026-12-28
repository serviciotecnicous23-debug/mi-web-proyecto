// El muro de las regiones: las encuestas cuentan sus votos, llegan con la lista y solo las pone quien escribió la publicación.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { insertRegionPostPollSchema } from "@shared/schema";

const leer = (r: string) => readFileSync(new URL(`../${r}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const rutas = leer("server/routes.ts");
const ruta = (cual: string) => rutas.slice(rutas.indexOf(cual), rutas.indexOf("\n  });", rutas.indexOf(cual)));

test("los votos se cuentan por opción, con el nombre de su tabla", () => {
  // Drizzle escribe solo «id» cuando la consulta es de una sola tabla, y dentro de la subconsulta ese «id» era el del voto
  assert.match(leer("server/storage.ts"), /FROM region_post_poll_votes v WHERE v\.option_id = region_post_poll_options\.id\)/);
  assert.match(leer("server/regiones-muro.ts"), /LEFT JOIN region_post_poll_votes v ON v\.option_id = o\.id/);
});

test("la encuesta la pone quien escribió la publicación (o la Administración), y es una sola", () => {
  const poner = ruta('app.post("/api/region-posts/:id/poll"');
  assert.match(poner, /if \(!post\) return res\.status\(404\)/);
  assert.match(poner, /if \(post\.userId !== req\.user!\.id && !isAdmin\(req\)\) return res\.sendStatus\(403\);/);
  assert.match(poner, /if \(await storage\.getRegionPostPoll\(postId\)\) return res\.status\(409\)/);
  assert.ok(poner.indexOf("403") < poner.indexOf("createRegionPostPoll"), "se revisa antes de guardar");
});

test("una encuesta lleva pregunta y de dos a seis opciones escritas", () => {
  const vale = (x: unknown) => insertRegionPostPollSchema.safeParse(x).success;
  assert.equal(vale({ question: "¿Qué día?", options: ["Sábado", "Domingo"] }), true);
  assert.equal(vale({ question: "¿Qué día?", options: ["Sábado"] }), false);
  assert.equal(vale({ question: "¿Qué día?", options: ["Sábado", "   "] }), false);
  assert.equal(vale({ question: "  ", options: ["Sábado", "Domingo"] }), false);
  assert.equal(vale({ question: "¿Qué día?", options: "ab" }), false);
  assert.equal(vale({ question: "¿Qué día?", options: Array(7).fill("otro") }), false);
});

test("la página no pide nada por cada publicación: todo llega con la lista", () => {
  const pagina = leer("client/src/pages/regiones.tsx");
  assert.doesNotMatch(pagina, /\/(my-vote|reactions|poll)`, \{ credentials/);
  assert.match(ruta("app.get(api.regionPosts.list.path"), /conReaccionesYEncuesta\(posts, req\.user\?\.id \?\? null\)/);
});
