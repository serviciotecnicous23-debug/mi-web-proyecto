// La parte de la lección para releer cuando el alumno falla dos veces el mismo objetivo (server/academia-parte-leccion.ts).
// npx tsx --test server/academia-parte-leccion.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONTENIDO } from "./academia/index";
import { actividadesDe } from "./academia/practicas/index";
import { parteDeLeccion } from "./academia-parte-leccion";

test("da el párrafo que tiene la frase, con el subtítulo de su sección", () => {
  let probadas = 0;
  for (const [id, l] of CONTENIDO) {
    let titulo: string | null = null;
    l.bloques.forEach((b, i) => {
      if (b.t === "subtitulo") titulo = b.texto;
      if (b.t !== "parrafo" || probadas >= 50) return;
      const frases = b.texto.match(/[^.!?]+[.!?]/g) ?? [];
      if (frases.length < 2 || frases[1].trim().split(/\s+/).length < 6) return;
      const p = parteDeLeccion(id, frases[1].trim());
      assert.ok(p, `${id}, bloque ${i}`);
      assert.equal(p!.titulo, titulo, `${id}, bloque ${i}`);
      // otro párrafo puede repetir la misma frase: basta que la parte la tenga
      assert.ok(p!.textos.join(" ").includes(frases[1].trim()), `${id}, bloque ${i}`);
      probadas++;
    });
  }
  assert.ok(probadas >= 50);
});

test("sin tildes ni signos también la encuentra; lo que no está en la lección no da nada", () => {
  const [id, l] = [...CONTENIDO].find(([, x]) => x.bloques.some((b) => b.t === "parrafo" && b.texto.length > 120))!;
  const b = l.bloques.find((x) => x.t === "parrafo" && x.texto.length > 120) as { t: "parrafo"; texto: string };
  const trozo = b.texto.slice(0, 100).replace(/\s+\S*$/, "");
  const sinTildes = trozo.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[.,;:¿?¡!]/g, "").toLowerCase();
  assert.ok(parteDeLeccion(id, sinTildes)?.textos.includes(b.texto));
  assert.equal(parteDeLeccion(id, "Los dinosaurios cantaban zarzuela en el mercado de abastos"), null);
  assert.equal(parteDeLeccion(id, "Dios"), null, "muy corta");
  assert.equal(parteDeLeccion("no-existe", trozo), null);
});

test("casi todas las frases de apoyo de las prácticas tienen su parte para releer", () => {
  const juntar = (x: unknown, out: string[]): void => {
    if (Array.isArray(x)) for (const y of x) juntar(y, out);
    else if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) k === "apoyo" && typeof v === "string" ? out.push(v) : juntar(v, out);
  };
  let total = 0;
  let conParte = 0;
  for (const id of CONTENIDO.keys()) {
    for (const a of actividadesDe(id) ?? []) {
      const apoyos: string[] = [];
      juntar(a.versiones, apoyos);
      for (const s of apoyos) {
        total++;
        if (parteDeLeccion(id, s)) conParte++;
      }
    }
  }
  assert.ok(total > 10_000, `${total}`);
  // (las demás son toda una parte por sí solas, casi siempre el «Para la vida», y ya se ven en «Lo dice la lección»;
  // unas 160 no están en la lección: son objetivos o preguntas)
  assert.ok(conParte / total > 0.94, `${conParte} de ${total}`);
});
