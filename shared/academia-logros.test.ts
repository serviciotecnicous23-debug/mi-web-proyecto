// Los logros y el personaje de estudio (shared/academia-logros.ts): rangos, piezas, vitrina y que todo se pueda ganar.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BARBAS_PJ, ESPECIALES_LOGRO, FAMILIAS_LOGRO, PELOS_PJ, PERSONAJE_INICIAL, PIEZAS_PJ, RANURAS_PJ, TOTAL_LOGROS, esAuto, familiaLogro, loQueFalta, loQueViene, masCerca, normalizarPersonaje,
  normalizarVitrina, nombreLogro, personajeQueSeVe, piezaAbierta, piezasDelFuego, piezasQueAbre, rangoDe, siguienteDe, vestirSolo, type Abiertos,
} from "./academia-logros";

const nada: Abiertos = { rangos: {}, especiales: [], fuego: 1 };

test("cada logro tiene 5 metas que suben y un nombre, y los ids no se repiten", () => {
  assert.equal(FAMILIAS_LOGRO.length, 16);
  assert.equal(new Set(FAMILIAS_LOGRO.map((f) => f.id)).size, FAMILIAS_LOGRO.length);
  for (const f of FAMILIAS_LOGRO) {
    assert.equal(f.metas.length, 5, f.id);
    for (let k = 1; k < 5; k++) assert.ok(f.metas[k] > f.metas[k - 1], f.id);
    assert.ok(f.meta(f.metas[0]).length > 5, f.id);
  }
  assert.equal(new Set(ESPECIALES_LOGRO.map((e) => e.id)).size, ESPECIALES_LOGRO.length);
});

test("el rango sale de las metas y lo que falta para el siguiente", () => {
  const f = familiaLogro("constancia")!;
  assert.equal(rangoDe(f, 0), 0);
  assert.equal(rangoDe(f, 3), 1);
  assert.equal(rangoDe(f, 13), 2);
  assert.equal(rangoDe(f, 14), 3);
  assert.equal(rangoDe(f, 500), 5);
  assert.equal(rangoDe(f, Number.NaN), 0);
  assert.deepEqual(siguienteDe(f, 1, 5), { meta: 7, pct: 5 / 7 });
  assert.deepEqual(siguienteDe(f, 0, 0), { meta: 3, pct: 0 });
  assert.equal(siguienteDe(f, 5, 120), null);
  const t = familiaLogro("tiempo")!;
  assert.equal(t.meta(60), "Suma 1 hora de estudio");
  assert.equal(t.meta(300), "Suma 5 horas de estudio");
});

test("cada pieza se abre con algo que existe, y lo de siempre está abierto desde el principio", () => {
  assert.equal(new Set(PIEZAS_PJ.map((p) => p.id)).size, PIEZAS_PJ.length);
  for (const p of PIEZAS_PJ) {
    assert.ok(p.id.startsWith(`${p.ranura}:`), p.id);
    const r = p.req;
    if (!r) continue;
    if ("logro" in r) {
      assert.ok(familiaLogro(r.logro), p.id);
      assert.ok(r.rango >= 1 && r.rango <= 5, p.id);
    } else if ("especial" in r) assert.ok(ESPECIALES_LOGRO.some((e) => e.id === r.especial), p.id);
    else assert.ok(r.fuego >= 2 && r.fuego <= 10, p.id);
  }
  for (const r of RANURAS_PJ) {
    const inicial = PERSONAJE_INICIAL[r.id];
    const p = PIEZAS_PJ.find((x) => x.id === inicial);
    assert.ok(p && p.ranura === r.id && p.req === null, r.id);
  }
  // (no hay dos piezas que se abran con el mismo rango del mismo logro: cada rango regala una cosa distinta)
  const reqs = PIEZAS_PJ.flatMap((p) => (p.req && "logro" in p.req ? [`${p.req.logro}#${p.req.rango}`] : []));
  assert.equal(new Set(reqs).size, reqs.length);
});

test("las piezas que abre un logro, un especial o un nivel de fuego", () => {
  assert.deepEqual(piezasQueAbre("constancia", 1), ["mano:lampara"]);
  assert.deepEqual(piezasQueAbre("constancia", 2), ["tunica:jacinto"]);
  assert.deepEqual(piezasQueAbre("esp:maestria", 1), ["aura:resplandor"]);
  assert.deepEqual(piezasQueAbre("lector", 4), []);
  assert.deepEqual(piezasDelFuego(10), ["aura:fuego"]);
  const lampara = PIEZAS_PJ.find((p) => p.id === "mano:lampara")!;
  assert.equal(piezaAbierta(lampara, nada), false);
  assert.equal(piezaAbierta(lampara, { ...nada, rangos: { constancia: 1 } }), true);
  const antorcha = PIEZAS_PJ.find((p) => p.id === "mano:antorcha")!;
  assert.equal(piezaAbierta(antorcha, { ...nada, fuego: 4 }), false);
  assert.equal(piezaAbierta(antorcha, { ...nada, fuego: 5 }), true);
});

test("el personaje se arregla solo: lo desconocido y lo cerrado vuelven a lo de siempre", () => {
  assert.deepEqual(normalizarPersonaje(null), PERSONAJE_INICIAL);
  assert.deepEqual(normalizarPersonaje("hola"), PERSONAJE_INICIAL);
  const raro = normalizarPersonaje({ piel: 99, pelo: "verde", colorPelo: -1, barba: "x", tunica: "manto:lana", mano: "mano:nada", fondo: "fondo:noche" });
  assert.equal(raro.piel, PERSONAJE_INICIAL.piel);
  assert.equal(raro.pelo, PERSONAJE_INICIAL.pelo);
  assert.equal(raro.tunica, PERSONAJE_INICIAL.tunica, "una pieza de otra ranura no entra");
  assert.equal(raro.mano, "mano:nada");
  assert.equal(raro.fondo, "fondo:noche", "sin saber lo abierto, se respeta lo guardado");
  const cerrado = normalizarPersonaje({ fondo: "fondo:noche", mano: "mano:lampara", piel: 5, pelo: "rizado", barba: "larga" }, { ...nada, rangos: { constancia: 1 } });
  assert.equal(cerrado.fondo, "fondo:aula", "la noche pide Racha de fuego en Zafiro");
  assert.equal(cerrado.mano, "mano:lampara");
  assert.equal(cerrado.piel, 5);
  assert.ok(PELOS_PJ.some((x) => x.id === cerrado.pelo) && BARBAS_PJ.some((x) => x.id === cerrado.barba));
});

test("se viste solo: cada ranura con lo más alto que ganó, sin tocar los rasgos (8-dic)", () => {
  assert.deepEqual(vestirSolo(PERSONAJE_INICIAL, nada), PERSONAJE_INICIAL, "sin logros queda como está");
  const a: Abiertos = { rangos: { practicas: 2, constancia: 1, lector: 1 }, especiales: [], fuego: 1 };
  const v = vestirSolo({ ...PERSONAJE_INICIAL, piel: 5, pelo: "rizado", barba: "corta" }, a);
  assert.equal(v.tunica, "tunica:ocre");
  assert.equal(v.manto, "manto:lana");
  assert.equal(v.mano, "mano:lampara", "de la tablilla y la lámpara, la que va más alto en la lista");
  assert.equal(v.faja, PERSONAJE_INICIAL.faja, "de la faja no ganó nada");
  assert.equal(v.piel, 5);
  assert.equal(v.pelo, "rizado");
  assert.equal(v.barba, "corta");
  const conFuego = vestirSolo(PERSONAJE_INICIAL, { ...nada, fuego: 5 });
  assert.equal(conFuego.mano, "mano:antorcha");
  assert.equal(conFuego.fondo, "fondo:fogata");
});

test("se viste solo mientras no lo vistan a mano; lo de antes se decide por su ropa", () => {
  assert.equal(esAuto(null), true);
  assert.equal(esAuto({}), true);
  assert.equal(esAuto({ piel: 4, pelo: "largo" }), true, "cambiar solo los rasgos no es vestirlo");
  assert.equal(esAuto({ tunica: "tunica:lana" }), false, "lo vistieron a mano antes del 8-dic");
  assert.equal(esAuto({ tunica: "tunica:lana", auto: true }), true);
  assert.equal(esAuto({ auto: false }), false);
  const a: Abiertos = { rangos: { practicas: 1 }, especiales: [], fuego: 1 };
  assert.equal(personajeQueSeVe(null, a).tunica, "tunica:ocre");
  assert.equal(personajeQueSeVe({ tunica: "tunica:lana", auto: false }, a).tunica, "tunica:lana");
  assert.equal(personajeQueSeVe({ tunica: "tunica:grana", auto: false }, a).tunica, PERSONAJE_INICIAL.tunica, "una pieza cerrada no se ve");
});

test("la vitrina: hasta 3, sin repetir y solo lo ganado (con el rango de hoy)", () => {
  const rangos = { constancia: 2, practicas: 1, lector: 0 };
  const v = normalizarVitrina(["constancia", "lector", "constancia", "esp:primera", "esp:maestria", "practicas", "tiempo"], rangos, ["primera"]);
  assert.deepEqual(v, [{ id: "constancia", rango: 2 }, { id: "esp:primera", rango: 1 }, { id: "practicas", rango: 1 }]);
  assert.deepEqual(normalizarVitrina("nada", rangos, []), []);
  assert.equal(nombreLogro("constancia", 2), "Racha de fuego · Plata");
  assert.equal(nombreLogro("esp:primera", 1), "Primer paso");
});

test("lo que viene: las metas más cercanas primero, sin las completas", () => {
  const familias = [
    { id: "constancia", valor: 6, rango: 1, ganados: [] },
    { id: "practicas", valor: 1, rango: 0, ganados: [] },
    { id: "niveles", valor: 5, rango: 5, ganados: [] },
    { id: "lector", valor: 20, rango: 1, ganados: [] },
  ];
  const v = loQueViene(familias, 3);
  assert.deepEqual(v.map((x) => x.id), ["constancia", "lector", "practicas"]);
  assert.equal(v[0].rango, 2);
  assert.equal(v[0].meta, 7);
});

test("lo que falta se dice en palabras: uno, varios y las horas hacia arriba", () => {
  const f = familiaLogro("lector")!;
  assert.equal(loQueFalta(f, 1, 23), "Te faltan 2 lecciones");
  assert.equal(loQueFalta(f, 1, 24), "Te falta 1 lección");
  assert.equal(loQueFalta(f, 5, 900), null);
  const t = familiaLogro("tiempo")!;
  assert.equal(loQueFalta(t, 2, 482), "Te faltan 7 horas de estudio");
  assert.equal(loQueFalta(t, 2, 899), "Te falta 1 hora de estudio");
  // (la racha puede haber bajado del rango que ya tiene: cuenta desde hoy)
  assert.equal(loQueFalta(familiaLogro("constancia")!, 2, 0), "Te faltan 14 días seguidos");
  for (const x of FAMILIAS_LOGRO) {
    assert.match(x.falta[0], /^Te falta 1 /, x.id);
    assert.match(x.falta[1](4), /^Te faltan 4 /, x.id);
  }
  assert.equal(TOTAL_LOGROS, 87);
});

test("lo más cerca: a quien empieza, su primera práctica; después, lo más avanzado, con los especiales que se cuentan", () => {
  const familias = FAMILIAS_LOGRO.map((f) => ({ id: f.id, valor: 0, rango: 0, ganados: [] }));
  const especiales = ESPECIALES_LOGRO.map((e) => ({ id: e.id, at: null as string | null }));
  assert.equal(masCerca({ familias, especiales })[0].id, "esp:primera");
  const con = familias.map((f) => (f.id === "lector" ? { ...f, valor: 23, rango: 1 } : f));
  const ya = [{ id: "primera", at: "2026-12-01T00:00:00.000Z" }, { id: "llamas", at: null, lleva: 9, de: 10 }, { id: "aldia", at: null, lleva: 0, de: 3 }];
  assert.deepEqual(masCerca({ familias: con, especiales: ya }).map((x) => x.id).slice(0, 2), ["lector", "esp:llamas"]);
  assert.equal(masCerca({ familias: con, especiales: ya }).some((x) => x.id === "esp:aldia"), false);
});
