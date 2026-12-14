// Pruebas de lo que la radio le pide a la web: npx tsx --test client/src/lib/radio-mensajes.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { leerMensajeDeLaRadio, RUTAS_DESDE_LA_RADIO, SALUDO_DE_LA_WEB } from "./radio-mensajes";

test("el saludo de la radio se reconoce y la web contesta con el suyo", () => {
  assert.deepEqual(leerMensajeDeLaRadio({ af: "radio", tipo: "hola" }), { tipo: "hola" });
  assert.deepEqual(SALUDO_DE_LA_WEB, { af: "web", tipo: "hola" });
});

test("«Juegos» y «Ministerio» de la radio abren sus páginas en la web", () => {
  assert.deepEqual(leerMensajeDeLaRadio({ af: "radio", tipo: "ir", ruta: "/juegos" }), { tipo: "ir", ruta: "/juegos" });
  assert.deepEqual(leerMensajeDeLaRadio({ af: "radio", tipo: "ir", ruta: "/bienvenida?desde=radio" }), {
    tipo: "ir",
    ruta: "/bienvenida?desde=radio",
  });
  for (const ruta of RUTAS_DESDE_LA_RADIO) assert.ok(ruta.startsWith("/") && !ruta.startsWith("//"));
});

test("nada de fuera elige otra página ni otra dirección", () => {
  for (const ruta of ["/admin", "//evil.example", "https://evil.example", "javascript:alert(1)", "/juegos/../admin", "", 5, null]) {
    assert.equal(leerMensajeDeLaRadio({ af: "radio", tipo: "ir", ruta }), null);
  }
});

test("lo que no es de la radio no se toma en cuenta", () => {
  for (const datos of [null, undefined, "hola", 7, [], {}, { tipo: "hola" }, { af: "web", tipo: "hola" }, { af: "radio" }, { af: "radio", tipo: "otra" }]) {
    assert.equal(leerMensajeDeLaRadio(datos), null);
  }
});
