// El personaje de estudio 3D (shared/academia-personaje.ts): que todo se pueda ganar, que lo guardado sea siempre válido
// y que vestirse solo no toque lo que cada quien eligió de sí mismo.
import { test } from "node:test";
import assert from "node:assert/strict";
import { ESPECIALES_LOGRO, FAMILIAS_LOGRO, type Abiertos } from "./academia-logros";
import { NIVELES_FUEGO } from "./practicas";
import {
  BASES, COLORES_OJOS_3D, COLORES_PELO_3D, CONJUNTOS_3D, GESTOS_3D, MAX_PECHO, PEINADOS_3D, PIELES_3D, PRENDAS_3D, RANURAS_3D, RANURAS_FOTO, aspectoAuto, aspectoInicial,
  aspectoQueSeVe, caminoDe3D, conMarcoYTituloDe, conPremiosDeConjuntos, conjuntoDelPremio, esDeFoto, marcoDe, piezasAbiertasDe, premiosQueCierra, principalDe, textoTitulo, tituloDe,
  comoSeAbre, conPrendas, huellaAspecto, loQueAbre3D, nombrePrenda, normalizarAspecto, normalizarPecho, prendaAbierta, prendaPuesta,
  requisitoCumplido, vestirSolo3D, type Aspecto,
} from "./academia-personaje";

const nada: Abiertos = { rangos: {}, especiales: [], fuego: 1 };
const todo: Abiertos = {
  rangos: Object.fromEntries(FAMILIAS_LOGRO.map((f) => [f.id, 5])),
  especiales: ESPECIALES_LOGRO.map((e) => e.id),
  fuego: NIVELES_FUEGO.length,
};

test("los ids no se repiten y cada prenda tiene nombre, rareza y una ranura que existe", () => {
  const ids = [...PRENDAS_3D.map((p) => p.id), ...GESTOS_3D.map((g) => `gesto:${g.id}`)];
  assert.equal(new Set(ids).size, ids.length);
  const ranuras = new Set<string>([...RANURAS_3D.map((r) => r.id), "pecho", ...RANURAS_FOTO.map((r) => r.id)]);
  for (const p of PRENDAS_3D) {
    assert.ok(ranuras.has(p.ranura), p.id);
    assert.ok(p.id.startsWith(`${p.ranura}:`), p.id);
    assert.ok(p.nombre.trim().length > 0, p.id);
    assert.ok(p.rareza >= 1 && p.rareza <= 4, p.id);
    assert.equal(nombrePrenda(p.id), p.ranura === "titulo" ? `Título: ${p.nombre}` : p.nombre);
    // (el femenino es solo de los títulos, y distinto del masculino)
    if (p.nombreM !== undefined) assert.ok(p.ranura === "titulo" && p.nombreM.trim() && p.nombreM !== p.nombre, p.id);
  }
});

test("todo lo que se gana se puede ganar: logros, especiales y niveles de fuego que existen", () => {
  for (const x of [...PRENDAS_3D, ...GESTOS_3D]) {
    const r = x.req;
    if (!r) continue;
    if ("logro" in r) {
      assert.ok(FAMILIAS_LOGRO.some((f) => f.id === r.logro), `${x.id}: no existe el logro ${r.logro}`);
      assert.ok(r.rango >= 1 && r.rango <= 5, x.id);
    } else if ("especial" in r) {
      assert.ok(ESPECIALES_LOGRO.some((e) => e.id === r.especial), `${x.id}: no existe el especial ${r.especial}`);
    } else if ("conjunto" in r) {
      assert.equal(conjuntoDelPremio(x.id)?.id, r.conjunto, `${x.id}: no es el premio del conjunto ${r.conjunto}`);
    } else {
      assert.ok(r.fuego >= 1 && r.fuego <= NIVELES_FUEGO.length, x.id);
    }
    assert.ok(comoSeAbre(r).length > 0, x.id);
    assert.ok(requisitoCumplido(r, todo), x.id);
    assert.ok(!requisitoCumplido(r, nada) || ("fuego" in r && r.fuego === 1), `${x.id} no debería estar abierto sin logros`);
  }
});

test("hay de qué ganar en cada ranura, para todos los niveles y en varias facetas", () => {
  for (const r of [...RANURAS_3D.map((x) => x.id), "pecho", ...RANURAS_FOTO.map((x) => x.id)]) {
    const deEsta = PRENDAS_3D.filter((p) => p.ranura === r);
    assert.ok(deEsta.some((p) => p.req), `${r}: nada que ganar`);
    if (r !== "pecho") assert.ok(deEsta.some((p) => !p.req), `${r}: sin algo libre para empezar`);
  }
  const facetas = new Set(PRENDAS_3D.map((p) => (p.req && "logro" in p.req ? p.req.logro : null)).filter(Boolean));
  assert.ok(facetas.size >= 10, `solo ${facetas.size} logros abren ropa`);
  for (const rareza of [1, 2, 3, 4]) assert.ok(PRENDAS_3D.some((p) => p.rareza === rareza && p.req), `sin prendas ganables de rareza ${rareza}`);
  // los uniformes del ministerio y de la radio, y botones y medallas para el pecho
  assert.ok(PRENDAS_3D.some((p) => p.id === "torso:uniforme"));
  assert.ok(PRENDAS_3D.some((p) => p.id === "torso:uniforme-radio"));
  assert.ok(PRENDAS_3D.filter((p) => p.id.startsWith("pecho:boton")).length >= 5);
  assert.ok(PRENDAS_3D.filter((p) => p.id.startsWith("pecho:medalla")).length >= 5);
});

test("el personaje inicial de hombre y de mujer es válido y solo lleva lo libre", () => {
  for (const b of BASES) {
    const a = aspectoInicial(b.id);
    assert.deepEqual(normalizarAspecto(a, nada), a);
    for (const r of RANURAS_3D) {
      const p = PRENDAS_3D.find((x) => x.id === a[r.id]);
      assert.ok(p && p.ranura === r.id && !p.req, `${b.id}/${r.id}`);
    }
    assert.ok(PEINADOS_3D.some((p) => p.id === a.pelo && p.base === b.id));
    assert.equal(a.pecho.length, 0);
    assert.equal(a.marco, "marco:nada");
    assert.equal(a.titulo, "titulo:nada");
    assert.equal(marcoDe(a), null);
    assert.equal(tituloDe(a), null);
  }
});

test("lo que llega se arregla: sin base no hay personaje y lo desconocido o cerrado vuelve a lo de siempre", () => {
  assert.equal(normalizarAspecto(null), null);
  assert.equal(normalizarAspecto({ piel: 2 }), null);
  assert.equal(normalizarAspecto({ base: "x" }), null);
  const raro = normalizarAspecto(
    { base: "m", piel: 99, pelo: "raya", colorPelo: -1, barba: true, torso: "torso:camino-honor", mano: "nada:raro", gesto: "salto", pecho: ["pecho:medalla-oro"] },
    nada,
  )!;
  const def = aspectoInicial("m");
  assert.equal(raro.piel, def.piel);
  assert.equal(raro.pelo, def.pelo, "el peinado de hombre no se le pone a una mujer");
  assert.equal(raro.colorPelo, def.colorPelo);
  assert.equal(raro.barba, false, "las mujeres no llevan barba");
  assert.equal(raro.torso, def.torso, "una prenda cerrada no se guarda");
  assert.equal(raro.mano, def.mano);
  assert.equal(raro.gesto, def.gesto);
  assert.deepEqual(raro.pecho, []);
  // con todo abierto, se queda lo elegido
  const bien = normalizarAspecto({ ...def, torso: "torso:camino-honor", pecho: ["pecho:medalla-oro"] }, todo)!;
  assert.equal(bien.torso, "torso:camino-honor");
  assert.deepEqual(bien.pecho, ["pecho:medalla-oro"]);
});

test("en el pecho van hasta 3, sin repetir y solo botones y medallas", () => {
  const pecho = PRENDAS_3D.filter((p) => p.ranura === "pecho").map((p) => p.id);
  const lista = normalizarPecho([pecho[0], pecho[0], "torso:uniforme", pecho[1], pecho[2], pecho[3]], todo);
  assert.deepEqual(lista, [pecho[0], pecho[1], pecho[2]]);
  assert.equal(lista.length, MAX_PECHO);
  // ponerse uno más quita el más viejo
  let a: Aspecto = { ...aspectoInicial("h"), pecho: [pecho[0], pecho[1], pecho[2]] };
  a = conPrendas(a, [pecho[3]]);
  assert.deepEqual(a.pecho, [pecho[1], pecho[2], pecho[3]]);
  assert.ok(prendaPuesta(a, pecho[3]) && !prendaPuesta(a, pecho[0]));
});

test("vestirse solo pone lo más raro que ganó y no toca piel, pelo ni barba", () => {
  const yo: Aspecto = { ...aspectoInicial("h"), piel: 8, pelo: "rapado", colorPelo: 7, barba: true };
  const vestido = vestirSolo3D(yo, todo);
  assert.equal(vestido.piel, 8);
  assert.equal(vestido.pelo, "rapado");
  assert.equal(vestido.colorPelo, 7);
  assert.equal(vestido.barba, true);
  for (const r of RANURAS_3D) {
    const puesta = PRENDAS_3D.find((p) => p.id === vestido[r.id])!;
    const mejor = Math.max(...PRENDAS_3D.filter((p) => p.ranura === r.id && p.req).map((p) => p.rareza));
    assert.equal(puesta.rareza, mejor, r.id);
  }
  assert.equal(vestido.pecho.length, MAX_PECHO);
  // sin nada ganado, se queda como estaba
  assert.deepEqual(vestirSolo3D(yo, nada), { ...yo, pecho: [] });
});

test("lo que se ve: se viste solo mientras no lo vista a mano", () => {
  const guardado = { ...aspectoInicial("m"), torso: "torso:estudio-azul" };
  assert.equal(aspectoAuto(guardado), true);
  assert.equal(aspectoAuto({ ...guardado, auto: false }), false);
  assert.notEqual(aspectoQueSeVe(guardado, todo)!.torso, "torso:estudio-azul");
  assert.equal(aspectoQueSeVe({ ...guardado, auto: false }, todo)!.torso, "torso:estudio-azul");
  assert.equal(aspectoQueSeVe(null, todo), null);
});

test("cada logro sabe lo que abre, y lo que abre se abre con él", () => {
  for (const f of FAMILIAS_LOGRO) {
    for (let rango = 1; rango <= 5; rango++) {
      for (const id of loQueAbre3D(f.id, rango)) {
        const x = id.startsWith("gesto:") ? GESTOS_3D.find((g) => `gesto:${g.id}` === id) : PRENDAS_3D.find((p) => p.id === id);
        assert.ok(x, id);
        const abiertos: Abiertos = { rangos: { [f.id]: rango }, especiales: [], fuego: 1 };
        assert.ok(requisitoCumplido(x!.req, abiertos), id);
      }
    }
  }
  for (const e of ESPECIALES_LOGRO) for (const id of loQueAbre3D(`esp:${e.id}`, 1)) assert.ok(nombrePrenda(id), id);
  // (los premios de los conjuntos no los abre un logro: se abren al tener todas las piezas)
  const ganables = [...PRENDAS_3D, ...GESTOS_3D].filter((x) => x.req && !("conjunto" in x.req)).length;
  let abiertas = 0;
  for (const f of FAMILIAS_LOGRO) for (let r = 1; r <= 5; r++) abiertas += loQueAbre3D(f.id, r).length;
  for (const e of ESPECIALES_LOGRO) abiertas += loQueAbre3D(`esp:${e.id}`, 1).length;
  for (let n = 1; n <= NIVELES_FUEGO.length; n++) abiertas += loQueAbre3D("fuego", n).length;
  assert.equal(abiertas, ganables, "alguna prenda no la abre ningún logro");
});

test("la huella cambia con lo que se ve y los catálogos de colores están completos", () => {
  const a = aspectoInicial("h");
  assert.equal(huellaAspecto(a), huellaAspecto({ ...a }));
  assert.notEqual(huellaAspecto(a), huellaAspecto({ ...a, piel: a.piel + 1 }));
  assert.notEqual(huellaAspecto(a), huellaAspecto({ ...a, torso: "torso:estudio-azul" }));
  assert.notEqual(huellaAspecto(a), huellaAspecto({ ...a, pecho: ["pecho:medalla-oro"] }));
  assert.notEqual(huellaAspecto(a), huellaAspecto({ ...a, ojos: 3 }));
  assert.equal(PIELES_3D.length, 10);
  assert.equal(COLORES_PELO_3D.length, 10);
  assert.ok(PRENDAS_3D.every((p) => !p.req || prendaAbierta(p, todo)));
});

test("el color de los ojos (v2): libre, con tope, y en café para los guardados antes", () => {
  assert.equal(COLORES_OJOS_3D[0].color, null, "el primero es el de la textura, sin teñir");
  assert.equal(new Set(COLORES_OJOS_3D.map((c) => c.nombre)).size, COLORES_OJOS_3D.length);
  assert.equal(normalizarAspecto({ base: "m", ojos: 6 })?.ojos, 6);
  assert.equal(normalizarAspecto({ base: "h", ojos: COLORES_OJOS_3D.length })?.ojos, 0);
  assert.equal(normalizarAspecto({ base: "h", ojos: "azul" })?.ojos, 0);
  // (un personaje guardado antes del color de ojos sigue igual, con los ojos de siempre)
  const viejo = { base: "m", piel: 4, pelo: "largo", colorPelo: 3, barba: false, gesto: "tranquilo" };
  assert.equal(normalizarAspecto(viejo)?.ojos, 0);
  assert.equal(normalizarAspecto(viejo)?.piel, 4);
});

test("el camino: una parada por logro (la más baja cerrada que abre algo), lo más cerca primero, sin especiales", () => {
  const desde = NIVELES_FUEGO.map((n) => n.desde);
  const ganables = [...PRENDAS_3D.map((p) => ({ id: p.id, req: p.req })), ...GESTOS_3D.map((g) => ({ id: `gesto:${g.id}`, req: g.req }))];
  type R = { logro: string; rango: number } | { fuego: number };
  const grado = (r: R) => ("logro" in r ? r.rango : r.fuego);
  const caminoDe = (r: R) => ("logro" in r ? r.logro : "fuego");
  // (los premios de los conjuntos no tienen parada propia)
  const deCamino = (r: (typeof ganables)[number]["req"]): r is R => !!r && !("especial" in r) && !("conjunto" in r);
  // sin nada: cada familia que abre algo sale una vez, en su parada más baja, con todo lo que esa parada abre
  const entero = caminoDe3D({}, { puntos: 0, desde }, nada, Infinity);
  const caminos = entero.map((t) => caminoDe(t.req));
  assert.equal(new Set(caminos).size, caminos.length, "una parada por camino");
  for (const t of entero) {
    assert.ok(t.ids.length > 0 && t.pct >= 0 && t.pct <= 1 && t.llevas <= t.meta);
    const delCamino = ganables.filter((x) => deCamino(x.req) && !requisitoCumplido(x.req, nada) && caminoDe(x.req) === caminoDe(t.req));
    const masBaja = Math.min(...delCamino.map((x) => grado(x.req as R)));
    assert.equal(grado(t.req), masBaja, `la parada de ${caminoDe(t.req)} es la más baja`);
    const esperados = delCamino.filter((x) => grado(x.req as R) === masBaja).map((x) => x.id);
    assert.deepEqual([...t.ids].sort(), [...esperados].sort());
  }
  const conAlgo = new Set(ganables.filter((x) => deCamino(x.req) && !requisitoCumplido(x.req, nada)).map((x) => caminoDe(x.req as R)));
  assert.equal(entero.length, conAlgo.size, "están todos los caminos que abren algo");
  for (let i = 1; i < entero.length; i++) assert.ok(entero[i - 1].pct > entero[i].pct || (entero[i - 1].pct === entero[i].pct && entero[i - 1].meta <= entero[i].meta), "del más cerca al más lejos");
  assert.equal(caminoDe3D({}, { puntos: 0, desde }, nada).length, 5, "de a 5");
  // con avance en una familia, su parada sale primero y dice cuánto lleva; lo ya abierto no sale
  const p = PRENDAS_3D.find((x) => x.req && "logro" in x.req && x.req.rango === 2)!;
  const req = p.req as { logro: string; rango: number };
  const meta = FAMILIAS_LOGRO.find((f) => f.id === req.logro)!.metas[1];
  const abiertos: Abiertos = { ...nada, rangos: { [req.logro]: 1 } };
  const [primero] = caminoDe3D({ [req.logro]: meta - 1 }, { puntos: 0, desde }, abiertos);
  assert.deepEqual(primero.req, req);
  assert.ok(primero.ids.includes(p.id));
  assert.equal(primero.llevas, meta - 1);
  assert.equal(primero.meta, meta);
  // al ganar ese rango, la parada pasa a la siguiente que abre algo
  const despues = caminoDe3D({ [req.logro]: meta }, { puntos: 0, desde }, { ...nada, rangos: { [req.logro]: 2 } }, Infinity).find((t) => caminoDe(t.req) === req.logro);
  if (despues) assert.ok(grado(despues.req) > 2);
  // el nivel de fuego cuenta por puntos
  const conFuego = PRENDAS_3D.find((x) => x.req && "fuego" in x.req)!;
  const nivel = (conFuego.req as { fuego: number }).fuego;
  const casi = caminoDe3D({}, { puntos: desde[nivel - 1] - 1, desde }, { ...nada, fuego: nivel - 1 }, Infinity).find((t) => "fuego" in t.req)!;
  assert.ok(grado(casi.req) <= nivel);
  if (grado(casi.req) === nivel) assert.ok(casi.pct > 0.9 && casi.pct < 1);
  // lo que se muestra de cada parada es lo más raro que abre (y un gesto solo si no abre ropa)
  for (const t of entero) {
    const id = principalDe(t);
    assert.ok(t.ids.includes(id));
    const r = PRENDAS_3D.find((x) => x.id === id)?.rareza ?? 0;
    for (const otro of t.ids) assert.ok((PRENDAS_3D.find((x) => x.id === otro)?.rareza ?? 0) <= r);
  }
  // con todo abierto no queda camino
  assert.deepEqual(caminoDe3D({}, { puntos: 99999, desde }, todo), []);
});

test("los conjuntos: piezas que existen, trajes de una pieza por ranura y el premio abierto solo con todas", () => {
  const ids = CONJUNTOS_3D.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length, "los ids no se repiten");
  const premios = CONJUNTOS_3D.map((c) => c.premio);
  assert.equal(new Set(premios).size, premios.length, "cada conjunto tiene su premio");
  for (const c of CONJUNTOS_3D) {
    assert.ok(c.nombre.trim() && c.lema.trim(), c.id);
    assert.ok(c.piezas.length >= 3, `${c.id}: muy pocas piezas`);
    assert.equal(new Set(c.piezas).size, c.piezas.length, `${c.id}: piezas repetidas`);
    const premio = PRENDAS_3D.find((p) => p.id === c.premio);
    assert.ok(premio, `${c.id}: el premio ${c.premio} no existe`);
    assert.deepEqual(premio!.req, { conjunto: c.id }, `${c.id}: el premio se abre con el conjunto`);
    assert.ok(premio!.rareza >= 3, `${c.id}: el premio vale más que una pieza común`);
    for (const id of c.piezas) {
      const p = PRENDAS_3D.find((x) => x.id === id);
      assert.ok(p, `${c.id}: no existe ${id}`);
      assert.ok(p!.req && !("conjunto" in p!.req), `${c.id}: ${id} debe ganarse con un logro (no libre ni premio)`);
    }
    if (c.tipo === "traje") {
      const ranuras = c.piezas.map((id) => PRENDAS_3D.find((x) => x.id === id)!.ranura).filter((r) => r !== "pecho");
      assert.equal(new Set(ranuras).size, ranuras.length, `${c.id}: un traje se viste entero, una pieza por ranura`);
    }
    // el premio: cerrado sin nada, abierto con todo y cerrado si falta una sola pieza
    assert.ok(!requisitoCumplido({ conjunto: c.id }, nada));
    assert.ok(requisitoCumplido({ conjunto: c.id }, todo));
    assert.equal(piezasAbiertasDe(c, todo).length, c.piezas.length);
    const ultima = PRENDAS_3D.find((x) => x.id === c.piezas[c.piezas.length - 1])!;
    const req = ultima.req as { logro: string; rango: number } | { especial: string } | { fuego: number };
    const casi: Abiertos = {
      rangos: { ...todo.rangos, ...("logro" in req ? { [req.logro]: req.rango - 1 } : {}) },
      especiales: "especial" in req ? todo.especiales.filter((e) => e !== req.especial) : todo.especiales,
      fuego: "fuego" in req ? req.fuego - 1 : todo.fuego,
    };
    assert.ok(!requisitoCumplido({ conjunto: c.id }, casi), `${c.id}: sin ${ultima.id} el premio sigue cerrado`);
    // se celebra con la pieza que lo cierra
    assert.deepEqual(premiosQueCierra([ultima.id], todo).includes(c.premio), true);
    assert.deepEqual(premiosQueCierra([ultima.id], casi).includes(c.premio), false);
  }
  // el servidor no guarda un premio cerrado: vuelve a lo de siempre
  const conPremio = { ...aspectoInicial("m"), aura: "aura:azul", pecho: ["pecho:medalla-camino"] };
  const sinNada = normalizarAspecto(conPremio, nada)!;
  assert.equal(sinNada.aura, "aura:nada");
  assert.deepEqual(sinNada.pecho, []);
  const conTodo = normalizarAspecto(conPremio, todo)!;
  assert.equal(conTodo.aura, "aura:azul");
  assert.deepEqual(conTodo.pecho, ["pecho:medalla-camino"]);
});

test("el camino: la parada que completa un conjunto trae su premio y lo muestra primero", () => {
  const desde = NIVELES_FUEGO.map((n) => n.desde);
  const c = CONJUNTOS_3D.find((x) => x.id === "camino")!;
  const ultima = PRENDAS_3D.find((x) => x.id === "cabeza:capucha")!;
  const req = ultima.req as { logro: string; rango: number };
  // con todas las piezas menos la capucha (abierta con «Lector», plata)
  const rangos: Record<string, number> = {};
  for (const id of c.piezas) {
    const r = PRENDAS_3D.find((x) => x.id === id)!.req as { logro: string; rango: number };
    rangos[r.logro] = Math.max(rangos[r.logro] ?? 0, r.rango);
  }
  rangos[req.logro] = req.rango - 1;
  const casi: Abiertos = { ...nada, rangos };
  const tramos = caminoDe3D({}, { puntos: 0, desde }, casi, Infinity);
  const t = tramos.find((x) => "logro" in x.req && x.req.logro === req.logro)!;
  assert.ok(t.ids.includes(ultima.id) && t.ids.includes(c.premio), t.ids.join(", "));
  assert.equal(principalDe(t), c.premio, "el premio se ve primero");
  assert.equal(tramos.filter((x) => x.ids.includes(c.premio)).length, 1, "en una sola parada");
  // los conjuntos no tienen parada propia y, con todo abierto, no queda camino
  assert.ok(tramos.every((x) => "logro" in x.req || "fuego" in x.req));
  assert.deepEqual(caminoDe3D({}, { puntos: 0, desde }, todo, Infinity), []);
  // si le faltan dos piezas de logros distintos, ninguna parada trae el premio
  const dos: Abiertos = { ...casi, rangos: { ...rangos, misiones: 0 } };
  assert.ok(!caminoDe3D({}, { puntos: 0, desde }, dos, Infinity).some((x) => x.ids.includes(c.premio)));
});

test("el premio de un conjunto se celebra una vez, con el último logro que abrió una de sus piezas", () => {
  const c = CONJUNTOS_3D.find((x) => x.id === "camino")!;
  const lista = [
    { id: "a", prendas: [c.piezas[0]] },
    { id: "b", prendas: ["torso:uniforme"] },
    { id: "c", prendas: [c.piezas[1], c.piezas[2]] },
  ];
  const con = conPremiosDeConjuntos(lista, todo);
  assert.deepEqual(con[0].prendas, [c.piezas[0]], "no va con el primero");
  assert.deepEqual(con[1].prendas, ["torso:uniforme"]);
  assert.ok(con[2].prendas.includes(c.premio), "va con el último que abrió una pieza");
  assert.equal(con.flatMap((x) => x.prendas).filter((id) => id === c.premio).length, 1, "una sola vez");
  assert.deepEqual(lista[2].prendas, [c.piezas[1], c.piezas[2]], "no cambia la lista que recibe");
  // sin el conjunto completo, nada
  assert.deepEqual(conPremiosDeConjuntos(lista, nada), lista);
  // un botón que cierra dos conjuntos a la vez (el traje azul jacinto y la colección): los dos premios
  const dos = conPremiosDeConjuntos([{ id: "x", prendas: ["pecho:boton-llama"] }], todo)[0].prendas;
  assert.ok(dos.includes("aura:azul") && dos.includes("pecho:medalla-botones"), dos.join(", "));
});

test("el marco y el título (v7): se guardan solo si están abiertos, se visten solos y no cambian el retrato", () => {
  const h = aspectoInicial("h");
  // lo guardado antes no los trae: queda sin marco ni título
  const viejo: Record<string, unknown> = { ...h };
  delete viejo.marco;
  delete viejo.titulo;
  const sinNada = normalizarAspecto(viejo, todo)!;
  assert.equal(sinNada.marco, "marco:nada");
  assert.equal(sinNada.titulo, "titulo:nada");
  // cerrado no se guarda; abierto, sí; de otra ranura, tampoco
  const pide = { ...h, marco: "marco:oro", titulo: "titulo:guardian" };
  assert.equal(normalizarAspecto(pide, nada)!.marco, "marco:nada");
  assert.equal(normalizarAspecto(pide, nada)!.titulo, "titulo:nada");
  assert.equal(normalizarAspecto(pide, todo)!.marco, "marco:oro");
  assert.equal(normalizarAspecto(pide, todo)!.titulo, "titulo:guardian");
  assert.equal(normalizarAspecto({ ...h, marco: "titulo:guardian", titulo: "marco:oro" }, todo)!.marco, "marco:nada");
  // se viste solo con el más raro (entre iguales, el último de la lista: el de más honor)
  const solo = vestirSolo3D(h, todo);
  for (const r of RANURAS_FOTO) {
    const de = PRENDAS_3D.filter((p) => p.ranura === r.id && p.req);
    const max = Math.max(...de.map((p) => p.rareza));
    assert.equal(solo[r.id], de.filter((p) => p.rareza === max).at(-1)!.id, r.id);
  }
  assert.equal(solo.titulo, "titulo:nivel-5");
  assert.equal(vestirSolo3D(h, nada).titulo, "titulo:nada");
  // el título se lee en femenino si es mujer; con «nada», no hay título ni marco
  const fiel = PRENDAS_3D.find((p) => p.id === "titulo:fiel")!;
  assert.equal(textoTitulo(fiel, "h"), "Siervo fiel");
  assert.equal(textoTitulo(fiel, "m"), "Sierva fiel");
  assert.deepEqual(tituloDe({ ...aspectoInicial("m"), titulo: "titulo:fiel" }), { id: "titulo:fiel", texto: "Sierva fiel", rareza: 3 });
  assert.equal(tituloDe({ ...h, titulo: "titulo:fiel" })!.texto, "Siervo fiel");
  assert.equal(nombrePrenda("titulo:fiel", "m"), "Título: Sierva fiel");
  assert.equal(tituloDe({ ...h, titulo: "marco:oro" }), null);
  assert.equal(marcoDe({ ...h, marco: "marco:oro" }), "marco:oro");
  assert.equal(marcoDe({ ...h, marco: "titulo:fiel" }), null);
  assert.equal(marcoDe(null), null);
  // se ponen como cualquier prenda
  const puesto = conPrendas(h, ["marco:oro", "titulo:fiel"]);
  assert.ok(prendaPuesta(puesto, "marco:oro") && prendaPuesta(puesto, "titulo:fiel"));
  assert.ok(PRENDAS_3D.filter(esDeFoto).every((p) => p.ranura === "marco" || p.ranura === "titulo"));
  // el retrato es la cara: el marco y el título no lo cambian (los retratos guardados siguen valiendo)
  assert.equal(huellaAspecto(puesto), huellaAspecto(h));
});

test("el marco y el título dan algo que ganar a los especiales y a los rangos que no abrían nada", () => {
  // cada especial abre algo
  for (const e of ESPECIALES_LOGRO) assert.ok(loQueAbre3D(`esp:${e.id}`, 1).length > 0, `el especial ${e.id} no abre nada`);
  // y quedan pocos rangos sin nada que ganar (solo arriba del todo)
  const vacios = FAMILIAS_LOGRO.flatMap((f) => [1, 2, 3, 4, 5].filter((k) => loQueAbre3D(f.id, k).length === 0).map((k) => `${f.id}#${k}`));
  assert.ok(vacios.length <= 6, `rangos sin nada: ${vacios.join(", ")}`);
  assert.ok(vacios.every((v) => Number(v.split("#")[1]) >= 4), `rangos bajos sin nada: ${vacios.join(", ")}`);
  // hay títulos de todas las rarezas y por lo menos un marco legendario
  for (const rareza of [1, 2, 3, 4]) assert.ok(PRENDAS_3D.some((p) => p.ranura === "titulo" && p.req && p.rareza === rareza), `sin títulos de rareza ${rareza}`);
  assert.ok(PRENDAS_3D.some((p) => p.ranura === "marco" && p.rareza === 4));
});

test("una página de antes que no manda el marco ni el título no los quita", () => {
  const guardado = { ...aspectoInicial("m"), marco: "marco:oro", titulo: "titulo:fiel" };
  const deAntes: Record<string, unknown> = { ...aspectoInicial("m"), torso: "torso:estudio" };
  delete deAntes.marco;
  delete deAntes.titulo;
  const junto = normalizarAspecto(conMarcoYTituloDe(deAntes, guardado), todo)!;
  assert.equal(junto.marco, "marco:oro");
  assert.equal(junto.titulo, "titulo:fiel");
  assert.equal(junto.torso, "torso:estudio");
  // la página nueva sí puede quitarlos, y lo que no tiene abierto no se guarda igual
  const nuevo = normalizarAspecto(conMarcoYTituloDe({ ...guardado, marco: "marco:nada" }, guardado), todo)!;
  assert.equal(nuevo.marco, "marco:nada");
  assert.equal(normalizarAspecto(conMarcoYTituloDe(deAntes, guardado), nada)!.marco, "marco:nada");
  // sin nada guardado, o con algo que no es un personaje, llega tal cual
  assert.equal(conMarcoYTituloDe(deAntes, null), deAntes);
  assert.equal(conMarcoYTituloDe(null, guardado), null);
  assert.equal(conMarcoYTituloDe("x", guardado), "x");
});
