// npx tsx --test shared/idioma-texto.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { esDebil, expresionDe, mismosHuecos, normalizar, palabraClave, patronDe, piezasDe, rellenar } from "./idioma-texto";
import { IDIOMAS, idiomaDe, idiomaSugerido } from "./idioma";

test("normaliza espacios", () => {
  assert.equal(normalizar("  Hola \n   mundo  "), "Hola mundo");
});

test("el patrón de una frase con huecos", () => {
  assert.equal(patronDe(["Tienes ", null, " materias"]), "Tienes {0} materias");
  assert.equal(patronDe(["Hola ", false, ", ¿cómo estás?"]), "Hola {0}, ¿cómo estás?");
  assert.equal(patronDe(["Lección", null, "de", null]), "Lección {0} de {1}");
  assert.equal(patronDe([null, " de ", null]), "{0} de {1}", "los huecos de texto de los bordes cuentan");
  assert.equal(patronDe([false, "Paso ", null, " de ", null, false]), "Paso {0} de {1}", "los íconos de los bordes no");
  assert.equal(patronDe(["(", null, ")"]), null, "sin letras");
  assert.equal(patronDe([false, " Guardar"]), null, "un ícono y un texto: se traduce el texto solo");
  assert.equal(patronDe(["Guardar"]), null);
  assert.equal(patronDe(["Faltan ", null, " de ", null, " días"]), "Faltan {0} de {1} días");
  assert.equal(patronDe(["Lee ", false, " primero"]), "Lee {0} primero");
});

test("piezas y huecos de una traducción", () => {
  assert.deepEqual(piezasDe("You have {0} subjects"), [{ texto: "You have " }, { hueco: 0 }, { texto: " subjects" }]);
  assert.ok(mismosHuecos("Faltan {0} de {1} días", "{1} days, {0} left"));
  assert.ok(!mismosHuecos("Faltan {0} de {1} días", "{0} days left"));
  assert.ok(!mismosHuecos("Faltan {0} días", "{0} days ({0})"));
});

test("la expresión de un patrón del código reconoce el texto armado", () => {
  const e = expresionDe("Lección {0} de {1}");
  assert.deepEqual("Lección 3 de 6".match(e)?.slice(1), ["3", "6"]);
  assert.equal("Lección 3 de".match(e), null);
  assert.deepEqual("Tu nota: 95 %".match(expresionDe("Tu nota: {0}%"))?.slice(1), ["95"]);
  assert.deepEqual("Hola, Ana".match(expresionDe("Hola, {0}"))?.slice(1), ["Ana"]);
  assert.equal(rellenar("Lesson {0} of {1}", ["3", "6"]), "Lesson 3 of 6");
});

test("la palabra índice es la más larga", () => {
  assert.equal(palabraClave("Lección {0} de {1}"), "lección");
  assert.equal(palabraClave("{0} %"), null);
});

test("idiomas: códigos únicos y el aviso en cada lengua", () => {
  const codigos = IDIOMAS.map((i) => i.codigo);
  assert.equal(new Set(codigos).size, codigos.length);
  for (const i of IDIOMAS.slice(1)) assert.ok(i.aviso.pregunta && i.aviso.si && i.aviso.no, i.codigo);
  assert.equal(idiomaDe("pt-BR")?.codigo, "pt");
  assert.equal(idiomaDe("fil")?.codigo, "tl");
  assert.equal(idiomaDe("xx"), null);
});

test("solo se ofrece otra lengua si el navegador no tiene el español", () => {
  assert.equal(idiomaSugerido(["en-US", "en"])?.codigo, "en");
  assert.equal(idiomaSugerido(["en-US", "es-US"]), null);
  assert.equal(idiomaSugerido(["es-MX"]), null);
  assert.equal(idiomaSugerido(["xx", "pt-BR"])?.codigo, "pt");
  assert.equal(idiomaSugerido(["xx"]), null);
});

test("un hueco nunca corta una palabra ni lo fijo calza dentro de otra palabra", () => {
  // (el espacio del patrón entre dos huecos tiene que estar en el texto)
  assert.equal("El Padre: no salió de la inteligencia de Pedro.".match(expresionDe("{0} {1} de {2} {3}."))?.[1], "El");
  assert.equal("ElPadre".match(expresionDe("{0} {1}")), null);
  // (« de » no calza dentro de «verdadero», ni «En» al principio de «Enviar»)
  assert.equal("Es verdadero".match(expresionDe("{0} de {1}")), null);
  assert.equal("Enviar la carta".match(expresionDe("En {0}")), null);
  assert.deepEqual("En la región".match(expresionDe("En {0}"))?.slice(1), ["la región"]);
  // (junto a los signos sigue tolerando espacios de más o de menos)
  assert.deepEqual("¿ Ana ?".match(expresionDe("¿{0}?"))?.slice(1), ["Ana"]);
  assert.deepEqual("Lección 3 :  Juan".match(expresionDe("Lección {0}: {1}"))?.slice(1), ["3", "Juan"]);
  assert.deepEqual("1/6".match(expresionDe("{0}/{1}"))?.slice(1), ["1", "6"]);
});

test("una frase débil es la que solo tiene fijas palabras cortas", () => {
  assert.ok(esDebil("{0} de {1}"));
  assert.ok(esDebil("En {0}"));
  assert.ok(esDebil("{0} {1} de {2} {3}."));
  assert.ok(!esDebil("Página {0}"));
  assert.ok(!esDebil("Lección {0} de {1}"));
});
