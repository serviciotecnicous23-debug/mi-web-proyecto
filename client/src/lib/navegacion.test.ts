// Pruebas de la navegación (lo que se puede probar sin navegador): npx tsx --test client/src/lib/navegacion.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { tituloCorto } from "./navegacion";
import { TITULO_GENERAL } from "@shared/titulos";

test("«Volver» nombra la página anterior sin la marca de la web", () => {
  assert.equal(tituloCorto("La salvación: nueva vida en Cristo · Academia Avivando el Fuego"), "La salvación: nueva vida en Cristo");
  assert.equal(tituloCorto("Biblia en línea gratis — Avivando el Fuego"), "Biblia en línea gratis");
  assert.equal(tituloCorto("Academia Avivando el Fuego"), "Academia");
  assert.equal(tituloCorto(TITULO_GENERAL), "Inicio");
  assert.equal(tituloCorto("Mensajes"), "Mensajes");
  assert.equal(tituloCorto(""), "");
});
