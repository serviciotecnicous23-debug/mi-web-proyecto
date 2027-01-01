// Al compartir un juego sale el suyo: nombre, texto y tarjeta. Y ningún juego se queda sin tarjeta.
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import test from "node:test";
import { CATALOGO } from "../client/src/games/catalogo";
import { renderPageHtml } from "./seo";
import { metaDeJuego } from "./seo-juegos";

const html = readFileSync(new URL("../client/index.html", import.meta.url), "utf8");
const dice = (ruta: string, cual: string) => renderPageHtml(html, ruta).match(new RegExp(`<meta property="og:${cual}" content="([^"]*)"`))?.[1];

/** El ancho y el alto de un JPG, de su cabecera. */
function medidas(archivo: string): [number, number] {
  const b = readFileSync(archivo);
  assert.equal(b.readUInt16BE(0), 0xffd8, `${archivo} no es un JPG`);
  for (let i = 2; i < b.length; i += 2 + b.readUInt16BE(i + 2)) if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
  throw new Error(`${archivo} no dice su tamaño`);
}

test("cada juego de /juegos tiene su tarjeta, del tamaño que se anuncia y liviana", () => {
  for (const id of ["todos", "sala", ...new Set(CATALOGO.map((t) => t.id))]) {
    const archivo = `client/public/arte-juegos/v1/compartir/${id}.jpg`;
    assert.deepEqual(medidas(archivo), [1000, 525], id);
    assert.ok(statSync(archivo).size < 200_000, `${id} pesa demasiado para WhatsApp`);
  }
});

test("al compartir un juego sale su nombre, de qué va y su tarjeta", () => {
  assert.equal(dice("/juegos/biblia/trigo", "title"), "El trigo y la cizaña · Juegos · Avivando el Fuego");
  assert.equal(dice("/juegos/biblia/trigo?seguir=1", "description"), "¿Está en la Biblia? Sepáralo deprisa. Gratis y sin instalar nada, en la web del Ministerio Avivando el Fuego.");
  assert.match(dice("/juegos/biblia/trigo/", "image")!, /\/arte-juegos\/v1\/compartir\/trigo\.jpg$/);
  assert.deepEqual([dice("/juegos/biblia/trigo", "image:width"), dice("/juegos/biblia/trigo", "image:height")], ["1000", "525"]);
  assert.equal(dice("/juegos/preguntas/tribus?ver=historia", "title"), "Las doce tribus · Juegos · Avivando el Fuego");
  assert.match(dice("/juegos/preguntas/esgrima", "image")!, /\/esgrima\.jpg$/);
  assert.match(dice("/juegos/quien-es-sabio", "image")!, /\/sabio\.jpg$/);
  assert.match(dice("/juegos/aprendiz-del-templo", "image")!, /\/aprendiz-del-templo\.jpg$/);
  assert.equal(dice("/juegos/aprendiz-del-templo?ir=ciudad", "title"), "Jerusalén en línea · Juegos · Avivando el Fuego");
});

test("una invitación a una partida, las carpetas y la página de todos", () => {
  assert.match(dice("/juegos/mesa/sala/ABCDEF", "description")!, /^Te invitan a una partida/);
  assert.match(dice("/juegos/mesa/sala/ABCDEF", "image")!, /\/sala\.jpg$/);
  assert.equal(dice("/juegos", "title"), "Juegos · Avivando el Fuego");
  assert.equal(dice("/juegos/mente", "title"), "Palabras y mente · Juegos · Avivando el Fuego");
  assert.equal(dice("/juegos/preguntas", "title"), "De la Biblia · Juegos · Avivando el Fuego");
  for (const ruta of ["/juego", "/juegos/no-existe", "/juegos/mesa/no-existe", "/juegos/constructor", "/academia"]) assert.equal(metaDeJuego(ruta), null, ruta);
});

test("todos los del catálogo dan algo que decir", () => {
  for (const t of CATALOGO) {
    const m = metaDeJuego(t.ir.split("?")[0], t.ir)!;
    assert.ok(m.title.startsWith(t.nombre) && m.description.startsWith(t.texto) && m.description.length < 200, t.id);
  }
});
