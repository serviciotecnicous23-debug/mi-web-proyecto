// Las visitas de la web: cada persona cuenta una vez al día y una vez por parte, y los paneles no se cuentan.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PARTES_WEB, avisoDe, contarVisita, diaDeLaSede, esParteWeb, leerMarca, parteDe, type MarcaVisita } from "./visitas";

test("cada página de la web tiene su parte y los paneles no se cuentan", () => {
  const app = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
  const rutas = [...app.matchAll(/<Route path="([^"]+)"/g)].map((m) => m[1].replace(/:[A-Za-z]+/g, "7"));
  assert.ok(rutas.length > 60, `${rutas.length} rutas`);
  const sinContar = [...new Set(rutas.filter((r) => parteDe(r) === null).map((r) => r.split("/")[1]))].sort();
  // Si una página nueva cae aquí, ponla en PARTE_DE_RUTA (o déjala fuera a propósito: los paneles, la pantalla de la radio y «Más», que es el menú)
  assert.deepEqual(sinContar, ["admin", "cabina", "finanzas", "invitado", "maestro", "mas", "mesa-prueba", "mi-iglesia", "planillas", "radio-live-scene", "reportes"]);
  assert.equal(parteDe("/"), "inicio");
  assert.equal(parteDe("/academia/leccion/n1-salvacion-1?x=1"), "academia");
  assert.equal(parteDe("/Biblioteca#juan"), "biblioteca");
  assert.equal(parteDe("/no-existe"), null);
  assert.equal(parteDe("/constructor"), null, "una palabra propia de los objetos no es una parte");
  for (const r of rutas) {
    const p = parteDe(r);
    if (p) assert.ok(esParteWeb(p) && PARTES_WEB[p], r);
  }
  assert.deepEqual(["/admin?tab=users", "/maestro/academia", "/mi-iglesia", "/reportes"].map(avisoDe), ["panel", "panel", "panel", "panel"], "en un panel solo se anota el día de quien entró");
  assert.deepEqual([avisoDe("/academia"), avisoDe("/no-existe"), avisoDe("/mesa-prueba")], ["academia", null, null]);
  assert.ok(!esParteWeb("panel"), "un panel no es una parte que se cuente");
  assert.ok(!esParteWeb("toString") && !esParteWeb("todo") && !esParteWeb(3));
});

test("la misma persona cuenta una vez al día y una vez por parte", () => {
  const a = contarVisita(null, "2026-12-25", "inicio");
  assert.deepEqual([a.nueva, a.nuevaParte, a.marca], [true, true, { dia: "2026-12-25", partes: ["inicio"] }]);
  const b = contarVisita(a.marca, "2026-12-25", "academia");
  assert.deepEqual([b.nueva, b.nuevaParte], [false, true]);
  const c = contarVisita(b.marca, "2026-12-25", "academia");
  assert.deepEqual([c.nueva, c.nuevaParte, c.marca.partes], [false, false, ["inicio", "academia"]]);
  const d = contarVisita(c.marca, "2026-12-26", "academia");
  assert.deepEqual([d.nueva, d.nuevaParte, d.marca.partes], [true, true, ["academia"]], "al otro día empieza de nuevo");
});

test("una marca dañada es como si no hubiera", () => {
  for (const mala of [null, "", "x", "3", "{}", '{"dia":7,"partes":[]}', '{"dia":"2026-12-25","partes":"academia"}']) assert.equal(leerMarca(mala), null, String(mala));
  const buena: MarcaVisita = { dia: "2026-12-25", partes: ["radio"] };
  assert.deepEqual(leerMarca(JSON.stringify(buena)), buena);
  assert.deepEqual(leerMarca('{"dia":"2026-12-25","partes":["radio","otra"]}'), buena, "una parte que ya no existe se quita");
});

test("el día es el de la sede: a las 11 de la noche en Texas todavía es hoy", () => {
  assert.equal(diaDeLaSede(new Date("2026-12-26T05:00:00Z")), "2026-12-25");
  assert.equal(diaDeLaSede(new Date("2026-12-26T06:30:00Z")), "2026-12-26");
});
