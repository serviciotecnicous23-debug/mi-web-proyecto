// npx tsx --test client/src/idioma/traductor.test.ts
// Lo que el traductor hace con los textos sueltos (títulos, lienzos, avisos). Lo de la página se prueba en el navegador.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Traductor } from "./traductor";

function con(catalogo: Record<string, string>): Traductor {
  const t = new Traductor();
  t.cargar(catalogo);
  return t;
}

test("un texto exacto, con sus espacios de los bordes", () => {
  const t = con({ "Crear cuenta": "Create account" });
  assert.equal(t.traducir("  Crear   cuenta "), "  Create account ");
  assert.equal(t.traducir("Otra cosa"), "Otra cosa");
});

test("una frase con huecos pone los valores (y traduce los que conoce)", () => {
  const t = con({ "Lección {0} de {1}": "Lesson {0} of {1}", "Tienes {0}": "You have {0}", materias: "courses" });
  assert.equal(t.traducir("Lección 3 de 6"), "Lesson 3 of 6");
  assert.equal(t.traducir("Tienes materias"), "You have courses");
});

test("se prefiere la frase cuyos huecos quedan limpios", () => {
  const t = con({ "Página {0}": "Page {0}", "{0} no encontrada": "{0} not found", Página: "Page" });
  // «Página {0}» dejaría «no encontrada» en español; «{0} no encontrada» deja todo traducido.
  assert.equal(t.traducir("Página no encontrada"), "Page not found");
});

test("el título va entero, o por partes entre « — » y « · »", () => {
  const t = con({
    "Página {0}": "Page {0}",
    "Página no encontrada": "Page not found",
    "Crear cuenta": "Create account",
    "({0}) Mensajes · Avivando el Fuego": "({0}) Messages · Avivando el Fuego",
  });
  assert.equal(t.traducirPorPartes("Página no encontrada — Avivando el Fuego"), "Page not found — Avivando el Fuego");
  assert.equal(t.traducirPorPartes("Crear cuenta — Avivando el Fuego"), "Create account — Avivando el Fuego");
  assert.equal(t.traducirPorPartes("(3) Mensajes · Avivando el Fuego"), "(3) Messages · Avivando el Fuego");
  assert.equal(t.traducirPorPartes("Página 2"), "Page 2");
  assert.equal(t.traducirPorPartes("Nada que ver — Avivando el Fuego"), "Nada que ver — Avivando el Fuego");
});

test("lo que cae en un hueco se traduce también si calza con otra frase", () => {
  const t = con({ "{0} · Academia": "{0} · Academy", "Lección {0}": "Lesson {0}" });
  assert.equal(t.traducir("Lección 3 · Academia"), "Lesson 3 · Academy");
});

test("un nombre de pila solo no se traduce", () => {
  const t = con({ Esperanza: "Hope", Paz: "Peace", "Hola, {0}": "Hi, {0}" });
  assert.equal(t.traducir("Esperanza"), "Esperanza");
  assert.equal(t.traducir("Hola, Paz"), "Hi, Paz");
});
