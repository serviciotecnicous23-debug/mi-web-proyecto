import { test } from "node:test";
import assert from "node:assert/strict";
import { NIVELES } from "./academia";
import { COLECCION, CONJUNTOS_ALUMNO, avanceConjunto, premioAbierto, progresoColeccion, requisitoPremio, type ProgresoColeccion } from "./academia-coleccion";
import { PRENDAS_3D, aspectoInicial, huellaAspecto, normalizarAspecto } from "./academia-personaje";
import { FAMILIAS_LOGRO } from "./academia-logros";

const vacio: ProgresoColeccion = { lecciones: 0, materias: 0, niveles: 0 };
const disponibles = (avance: ProgresoColeccion) => COLECCION.filter((p) => premioAbierto(p, avance)).map((p) => p.id);

test("cada pieza tiene una única entrada y metas alcanzables con las clases disponibles", () => {
  const materias = NIVELES.flatMap((n) => n.materias).filter((m) => m.disponible);
  const maximo = {
    lecciones: materias.flatMap((m) => m.lecciones).length, materias: materias.length,
    niveles: NIVELES.filter((n) => n.materias.length && n.materias.every((m) => m.disponible)).length,
  };
  assert.equal(new Set(COLECCION.map((p) => p.id)).size, COLECCION.length);
  assert.deepEqual(disponibles(vacio), ["original", "estudio", "nada"]);
  for (const p of COLECCION) {
    assert.ok(p.nombre && requisitoPremio(p), p.id);
    assert.ok(Number.isInteger(p.meta) && p.meta >= 0 && p.meta <= maximo[p.unidad], p.id);
    if (!p.meta) continue;
    assert.ok(!premioAbierto(p, { ...vacio, [p.unidad]: p.meta - 1 }), p.id);
    assert.ok(premioAbierto(p, { ...vacio, [p.unidad]: p.meta }), p.id);
  }
});

test("se reconoce el avance anterior al editor, incluso entre dos rangos de un logro", () => {
  assert.deepEqual(disponibles(progresoColeccion(null)), disponibles(vacio));
  const avance = progresoColeccion({ familias: [
    { id: "lector", valor: 3, rango: 0 }, { id: "materias", valor: 0, rango: 0 }, { id: "niveles", valor: 0, rango: 0 },
  ] });
  assert.equal(avance.lecciones, 3);
  assert.deepEqual(disponibles(avance), ["original", "estudio", "bosque", "mision", "nada", "gafas", "insignia"]);
  const experto = progresoColeccion({ familias: [
    { id: "lector", valor: 12, rango: 1 }, { id: "materias", valor: 3, rango: 1 }, { id: "niveles", valor: 2, rango: 2 },
  ] });
  assert.equal(disponibles(experto).length, COLECCION.length);
});

test("cada torso ganado abre su equivalente, sin conceder accesorios por logros de práctica", () => {
  const equivalencia: Record<string, string> = {
    "torso:camino": "bosque", "torso:camino-arena": "mision", "torso:camino-jacinto": "marino",
    "torso:camino-grana": "grana", "torso:camino-purpura": "honor", "torso:uniforme": "marino",
    "torso:uniforme-radio": "radio", "torso:lino-fino": "honor", "torso:camino-honor": "honor",
  };
  for (const p of PRENDAS_3D) {
    if (p.ranura !== "torso" || !p.req) continue;
    assert.ok("logro" in p.req);
    const avance = progresoColeccion({ familias: [{ id: p.req.logro, valor: 0, rango: p.req.rango }] });
    const premio = COLECCION.find((x) => x.id === equivalencia[p.id]);
    assert.ok(premio && premioAbierto(premio, avance), p.id);
    assert.match(requisitoPremio(premio), / o /);
    assert.equal(disponibles(avance).filter((id) => id === premio.id).length, 1);
  }
  const rangos = Object.fromEntries(FAMILIAS_LOGRO.map((f) => [f.id, 5]));
  for (const p of COLECCION.filter((x) => x.tipo === "accesorio" && x.meta > 0)) {
    assert.ok(!premioAbierto(p, { ...vacio, rangos }), p.id);
  }
});

test("el aspecto siempre valida los rangos, la ranura y los identificadores de ilustración", () => {
  const a = aspectoInicial("m");
  const invalido = normalizarAspecto({ ...a, ilustracion: "mateo", cejas: 4, formaOjos: 4, peinado: 12, traje: "corona", accesorio: "marino" });
  assert.deepEqual(invalido, a);
  for (const cambio of [{ ilustracion: "noemi" }, { cejas: 1 }, { formaOjos: 3 }, { peinado: 11 }, { traje: "estudio" }, { accesorio: "gafas" }]) {
    assert.notEqual(huellaAspecto(a), huellaAspecto({ ...a, ...cambio }));
  }
});

test("un conjunto requiere sus dos piezas incluso cuando el alumno heredó el traje", () => {
  assert.equal(CONJUNTOS_ALUMNO.length,6);
  for (const c of CONJUNTOS_ALUMNO) {
    assert.equal(c.traje.tipo,"traje");
    assert.equal(c.accesorio.tipo,"accesorio");
    assert.equal(avanceConjunto(c,vacio).disponible,false);
    assert.ok(avanceConjunto(c,vacio).falta.length);
    assert.ok(avanceConjunto(c,{lecciones:12, materias:3, niveles:2}).disponible);
  }
  const mision=CONJUNTOS_ALUMNO.find(c=>c.traje.id==="mision")!;
  const dos={...vacio,lecciones:2,rangos:{dias:1}};
  assert.deepEqual(avanceConjunto(mision,dos).falta,[mision.accesorio]);
  assert.ok(avanceConjunto(mision,{...dos,lecciones:3}).disponible);
  const honor=CONJUNTOS_ALUMNO.find(c=>c.traje.id==="honor")!;
  assert.deepEqual(avanceConjunto(honor,vacio).falta,[honor.traje,honor.accesorio]);
});
