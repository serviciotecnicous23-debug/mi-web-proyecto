import { test } from "node:test";
import assert from "node:assert/strict";
import { PLANTILLAS, cargoDe, diasDesde, entraEnGrupo, rellenar } from "./academia-mensajes";

test("rellenar: el primer nombre, la materia y los días", () => {
  const t = rellenar("Hola, {nombre}: hace {dias} que no sigues con {materia}.", { nombre: "  Ana María  Pérez", materia: "Fundamentos de la fe", dias: 9 });
  assert.equal(t, "Hola, Ana: hace 9 días que no sigues con Fundamentos de la fe.");
  assert.equal(rellenar("{dias}", { nombre: "x", materia: null, dias: 1 }), "1 día");
  assert.equal(rellenar("{dias}", { nombre: "x", materia: null, dias: null }), "unos días");
  assert.equal(rellenar("{nombre} y {materia}", { nombre: "", materia: "  ", dias: 0 }), "estudiante y tu materia");
  // lo que no es una marca queda tal cual, y una marca repetida se completa todas las veces
  assert.equal(rellenar("{nombre} {otra} {nombre}", { nombre: "Luis", materia: null, dias: 3 }), "Luis {otra} Luis");
});

test("las plantillas solo usan las marcas que se completan", () => {
  for (const p of PLANTILLAS) {
    const lleno = rellenar(`${p.titulo} ${p.texto}`, { nombre: "Ana", materia: "Oración", dias: 12 });
    assert.ok(!/[{}]/.test(lleno), p.id);
    assert.ok(p.titulo.length <= 120 && p.texto.length <= 2000, p.id);
  }
  assert.equal(new Set(PLANTILLAS.map((p) => p.id)).size, PLANTILLAS.length);
});

test("los grupos: todos, o los que no estudian hace tantos días (y los que nunca estudiaron)", () => {
  assert.equal(entraEnGrupo("todos", 0), true);
  assert.equal(entraEnGrupo("sin7", 6), false);
  assert.equal(entraEnGrupo("sin7", 7), true);
  assert.equal(entraEnGrupo("sin14", 13), false);
  assert.equal(entraEnGrupo("sin30", 45), true);
  assert.equal(entraEnGrupo("sin30", null), true);
  assert.equal(entraEnGrupo("otro" as never, 99), false);
});

test("diasDesde y la firma de cada rol", () => {
  const ahora = Date.parse("2026-12-13T12:00:00Z");
  assert.equal(diasDesde("2026-12-10T12:00:00Z", ahora), 3);
  assert.equal(diasDesde("2026-12-13T11:00:00Z", ahora), 0);
  assert.equal(diasDesde(null, ahora), null);
  assert.equal(diasDesde("no es fecha", ahora), null);
  assert.equal(cargoDe("admin"), "Administración de la academia");
  assert.equal(cargoDe("maestro_iglesia"), "Maestro de tu iglesia");
  assert.equal(cargoDe("miembro"), "Academia Avivando el Fuego");
});
