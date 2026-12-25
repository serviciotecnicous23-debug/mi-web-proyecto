import { test } from "node:test";
import assert from "node:assert/strict";
import { PALABRAS_DE_ANIMO, PLANTILLAS, PLANTILLA_DE_ALERTA, animoPara, cargoDe, diasDesde, entraEnGrupo, plantillaParaAlertas, rellenar } from "./academia-mensajes";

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

test("las palabras de ánimo de un mentor: completas también para quien no cursa nada ni estudió nunca", () => {
  for (const p of PALABRAS_DE_ANIMO) {
    const lleno = rellenar(`${p.titulo} ${p.texto}`, { nombre: "Ana Ruiz", materia: null, dias: null });
    assert.ok(!/[{}]/.test(lleno) && lleno.includes("Hola, Ana:"), p.id);
  }
  assert.equal(new Set(PALABRAS_DE_ANIMO.map((p) => p.id)).size, PALABRAS_DE_ANIMO.length);
  assert.ok(PALABRAS_DE_ANIMO.some((p) => p.id === animoPara(true)) && PALABRAS_DE_ANIMO.some((p) => p.id === animoPara(false)));
  assert.notEqual(animoPara(true), animoPara(false));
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

test("plantillaParaAlertas: cada alerta lleva a un mensaje típico que existe", () => {
  const ids = new Set(PLANTILLAS.map((p) => p.id));
  for (const [clave, plantilla] of PLANTILLA_DE_ALERTA) assert.ok(ids.has(plantilla), `${clave} → ${plantilla}`);
  assert.ok(ids.has(plantillaParaAlertas([])));
  // dejar de estudiar pesa más que el promedio; la meta y el repaso, que no abandone; lo del equipo, ánimo
  assert.equal(plantillaParaAlertas(["promedio", "inactivo"]), "extranamos");
  assert.equal(plantillaParaAlertas(["sin-empezar"]), "extranamos");
  assert.equal(plantillaParaAlertas(["meta"]), "no-abandones");
  assert.equal(plantillaParaAlertas(["revision", "mentor"]), "animo");
});
