// Un nombre de clase, un solo significado: si en la misma hoja de estilos de la academia se escribe dos veces la regla
// base de una clase (`.sa-luego{…}`), casi siempre es que se reutilizó un nombre que ya servía para otra cosa, y una de
// las dos páginas se rompe sin que nadie lo note (pasó el 25-dic-2026 con la tarjeta «Lo que sigue»). Los cambios por
// tamaño de pantalla (@media) y los que llevan estado o van dentro de otra clase no cuentan.
// Si falla: ponle otro nombre a la clase nueva, o junta las dos reglas si de verdad es la misma.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const RAIZ = fileURLToPath(new URL("../client/src/components/", import.meta.url));

/** Las reglas de primer nivel (fuera de @media y compañía) cuyo selector es una sola clase, con cuántas veces salen. */
function clasesRepetidas(css: string): string[] {
  const texto = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const veces = new Map<string, number>();
  let nivel = 0;
  let desde = 0;
  let dentroDeRegla = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (c === "{") {
      const selector = texto.slice(desde, i).trim();
      if (nivel === 0) {
        dentroDeRegla = !selector.startsWith("@");
        if (dentroDeRegla) for (const s of selector.split(",")) if (/^\.[\w-]+$/.test(s.trim())) veces.set(s.trim(), (veces.get(s.trim()) ?? 0) + (selector.includes(",") ? 0 : 1));
      }
      nivel++;
      desde = i + 1;
    } else if (c === "}") {
      nivel--;
      desde = i + 1;
    } else if (c === ";" && !dentroDeRegla) desde = i + 1;
  }
  return [...veces].filter(([, n]) => n > 1).map(([s]) => s);
}

test("las hojas de estilo de la academia no usan el mismo nombre para dos cosas", () => {
  const hojas = ["academia", "practicas"].flatMap((carpeta) =>
    (readdirSync(path.join(RAIZ, carpeta), { recursive: true }) as string[]).filter((f) => f.endsWith(".css")).map((f) => path.join(carpeta, f)),
  );
  assert.ok(hojas.length >= 8, `solo se encontraron ${hojas.length} hojas`);
  const malas = hojas.flatMap((h) => clasesRepetidas(readFileSync(path.join(RAIZ, h), "utf8")).map((c) => `${h}: ${c}`));
  assert.deepEqual(malas, []);
});

test("la revisión encuentra el caso que rompió «Lo que sigue»", () => {
  assert.deepEqual(clasesRepetidas(".sa-sigue{display:flex}\n.a .b{c:d}\n.sa-sigue{padding:17px}"), [".sa-sigue"]);
  assert.deepEqual(clasesRepetidas(".x{a:b}\n@media (min-width:1px){.x{a:c}}\n.x[data-y]{a:d}\n.x,.y{a:e}"), []);
});
