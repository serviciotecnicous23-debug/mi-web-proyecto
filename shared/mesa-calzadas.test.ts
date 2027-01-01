import { test } from "node:test";
import assert from "node:assert/strict";
import { azarConSemilla, jugadaValida, type Azar, type NivelBot } from "./mesa";
import { CALZADAS as C, CUENTA, ENCARGOS, MS_C, PUEBLOS, REGLAS, VIAS, caminoA, cupo, etapaDe, fiestaDe, ganadoresDe, jugadasDe, llega, loQueFalta, pago, previa, puntosDe, recoge, repartoRegion, rinde, saca, type EstadoCalzadas } from "./mesa/calzadas";
import { NIVELES, PESOS, RASGOS, cuentas, piensa } from "./mesa/calzadas-bot";
import { DESIERTO, ETAPAS, FUENTE, JERUSALEN, PUEBLO, REGIONES, TERRENOS, bolsaPara, mapaPara } from "./mesa/calzadas-mapa";
import { rejuega } from "./mesa/hechos";
import { azarDeJugada } from "./mesa/repetir";

const MONTE = 0, RUINAS = 1, CAMPO = 2;
const sillas = (n: number, bot: NivelBot | null = null) => Array.from({ length: n }, (_, i) => ({ n: i, nombre: `J${i}`, bot }));
/** Una mesa recién puesta, donde empieza J0 y no hay encargos que estorben las cuentas. */
const mesa = (n = 2, cambia: Partial<EstadoCalzadas> = {}, op: Record<string, string> = {}): EstadoCalzadas => ({ ...C.estadoInicial(sillas(n), azarConSemilla(5), op), orden: sillas(n).map((x) => x.n), bienes: sillas(n).map(() => [2, 2, 1]), encargos: [], cumplidos: [], ...cambia });
type Lugar = { k?: number; de?: number; alto?: number; via?: number };
const pon = (e: EstadoCalzadas, cosas: Record<number, Lugar>): EstadoCalzadas => {
  const f = structuredClone(e);
  for (const [h, x] of Object.entries(cosas)) {
    f.terreno[+h] = x.k ?? f.terreno[+h];
    if (x.de !== undefined) (f.casa[+h] = x.de), (f.alto[+h] = x.alto ?? 1);
    if (x.via !== undefined) f.via[+h] = x.via;
  }
  return f;
};
/** El azar que saca de la bolsa ese terreno. */
const sale = (e: EstadoCalzadas, k: number): Azar => () => (e.bolsa.slice(0, k).reduce((s, x) => s + x, 0) + 0.5) / e.bolsa.reduce((s, x) => s + x, 0);
const hace = (e: EstadoCalzadas, j: string, azar: Azar = azarConSemilla(9)) => {
  const a = C.turnoDe(e)!;
  assert.ok(jugadaValida(C, e, a, j), `no vale ${j}: ${C.porQueNo!(e, a, j)}`);
  const antes = JSON.stringify(e), f = C.aplicar(e, a, j, azar);
  assert.equal(JSON.stringify(e), antes, `${j} cambió la mesa de antes`);
  return f;
};
const M = mapaPara(2), CERCA = M.vecinos[M.centro].filter((h) => h !== M.ruinas), LEJOS = M.junto.map((j, h) => (j || h === M.centro || M.pueblos.includes(h) ? -1 : h)).filter((h) => h >= 0);
const nuevos = (e: EstadoCalzadas, f: EstadoCalzadas) => f.eventos.filter((x) => x.n > e.ev);

test("calzadas: el mapa está bien armado", () => {
  for (const [n, lugares] of [[2, 31], [3, 41], [4, 41]]) {
    const m = mapaPara(n);
    assert.equal(m.n, lugares);
    assert.equal(m.vecinos[m.centro].length, 6);
    // todos se tocan de ida y vuelta, y desde Jerusalén se llega a todos
    m.vecinos.forEach((l, h) => l.forEach((v) => assert.ok(v !== h && m.vecinos[v].includes(h))));
    const vistos = new Set([m.centro]);
    for (const h of vistos) m.vecinos[h].forEach((v) => vistos.add(v));
    assert.equal(vistos.size, lugares);
    for (let r = 0; r < 5; r++) assert.ok(m.region.filter((x) => x === r).length >= 5, REGIONES[r].nombre);
    // Jerusalén toca las cinco regiones: nadie empieza lejos de ninguna
    assert.equal(new Set(m.vecinos[m.centro].map((v) => m.region[v])).size, 5);
    // cada región tiene su pueblo en la orilla, a tres o cuatro lugares de Jerusalén: ninguno se une de paso ni de una vez
    const lejos = m.x.map((_, h) => (h === m.centro ? 0 : 99)), e = C.estadoInicial(sillas(n), azarConSemilla(1));
    for (const h of vistos) m.vecinos[h].forEach((v) => (lejos[v] = Math.min(lejos[v], lejos[h] + 1)));
    assert.deepEqual(m.pueblos.map((h) => m.region[h]), [0, 1, 2, 3, 4]);
    m.pueblos.forEach((h) => assert.ok(m.vecinos[h].length < 6 && [3, 4].includes(lejos[h]) && m.vecinos[h].every((v) => !m.pueblos.includes(v)), `${n} personas, pueblo en ${h}, a ${lejos[h]}`));
    // la bolsa tiene un terreno para cada lugar cubierto que no es un pueblo
    assert.equal(bolsaPara(n).reduce((s, x) => s + x, 0), e.terreno.filter((k) => k < 0).length - 5);
    // cada quien empieza con lo de su puesto, le toque a quien le toque empezar
    for (let s = 0; s < 8; s++) for (const cosechas of ["5", "3"]) {
      const q = C.estadoInicial(sillas(n), azarConSemilla(s), { cosechas });
      assert.deepEqual(q.orden.map((a) => q.bienes[a]), REGLAS.inicio[+cosechas][n]);
    }
  }
  // en el mapa chico se ven desde el principio las ruinas del norte, por donde llegaron
  assert.equal(REGIONES[M.region[M.ruinas!]].id, "mizpa");
  assert.equal(mapaPara(3).ruinas, null);
  for (const x of [...TERRENOS, ...REGIONES, ...ETAPAS, ...Object.values(ENCARGOS)]) assert.match(x.ref, /^[\p{L} -]+ \d+:\d+$/u);
  assert.ok(PESOS.length === 5 && PESOS.every((p) => p.length === RASGOS.length));
});

test("calzadas: explorar, abrir calzada y hasta dónde se llega", () => {
  const e = mesa(), [x, y] = CERCA, lejos = M.vecinos[x].find((h) => LEJOS.includes(h))!;
  assert.deepEqual(C.jugadasValidas(e, 0).filter((j) => j[0] === "x").map((j) => +j.slice(1)).sort(), [...CERCA].sort());
  assert.ok(!llega(e, lejos));
  // el monte da madera; la fuente, del bien que menos tienes y un punto; el desierto, solo el punto
  let f = hace(e, `x${x}`, sale(e, MONTE));
  assert.deepEqual([f.terreno[x], f.bienes[0], puntosDe(f, 0), f.trabajos], [MONTE, [3, 2, 1], 0, 3]);
  assert.deepEqual(nuevos(e, f), [{ t: "explora", a: 0, h: x, k: MONTE, b: 0, n: e.ev + 1 }]);
  f = hace(f, `x${y}`, sale(f, FUENTE));
  assert.deepEqual([f.bienes[0], puntosDe(f, 0), f.bolsa[FUENTE]], [[3, 2, 2], 1, bolsaPara(2)[FUENTE] - 1]);
  assert.deepEqual(hace(e, `x${x}`, sale(e, DESIERTO)).bienes[0], [2, 2, 1]);
  // la calzada es gratis, da un punto y deja llegar más lejos a todos
  f = hace(f, `c${x}`);
  assert.deepEqual([f.via[x], puntosDe(f, 0), f.bienes[0]], [0, 2, [3, 2, 2]]);
  assert.ok(llega(f, lejos));
  f = hace(f, "f");
  assert.ok(C.turnoDe(f) === 1 && C.jugadasValidas(f, 1).includes(`x${lejos}`));
  assert.equal(f.trabajos, REGLAS.trabajos);
});

test("calzadas: unir un pueblo con Jerusalén", () => {
  // de Jerusalén a Mizpa: dos calzadas de J1 y una de J0; falta la del pueblo
  const h = M.pueblos[0], { l } = caminoA(mesa(), h, 0), [x, y] = l, resto = l.slice(2, -1);
  assert.ok(l.at(-1) === h && M.junto[x] && M.vecinos[x].includes(y));
  const e = pon(mesa(), { [x]: { k: MONTE, via: 1 }, [y]: { k: CAMPO, via: 0 }, ...Object.fromEntries(resto.map((z) => [z, { k: MONTE, via: 1 }])) });
  const gana = l.slice(0, -1).reduce((p, z) => ((p[e.via[z]] += REGLAS.pueblo[1]), p), [REGLAS.pueblo[0], 0]);
  // cubierto se explora como cualquier lugar, pero ya se sabe qué hay: da una piedra y no gasta la bolsa
  let f = hace(e, `x${h}`);
  assert.deepEqual([f.terreno[h], f.bienes[0], f.bolsa, puntosDe(f, 0), caminoA(f, h, 0)], [PUEBLO, [2, 3, 1], e.bolsa, 0, { l, faltan: 1 }]);
  assert.deepEqual(nuevos(e, f), [{ t: "explora", a: 0, h, k: PUEBLO, b: 1, n: e.ev + 1 }]);
  assert.match(C.porQueNo!(f, 0, `k${h}`)!, /pueblo caído/);
  assert.ok(!C.jugadasValidas(f, 0).includes(`k${h}`));
  // quien abre la última gana más, pero cada calzada del camino le da algo a quien la abrió, y se avisa antes
  const antes = previa(f, `c${h}`), g = hace(f, `c${h}`);
  assert.deepEqual([antes.une, antes.puntos], [gana, REGLAS.deCalzada + gana[0]]);
  assert.deepEqual(g.cuenta.map((c) => c[PUEBLOS]), gana);
  assert.equal(g.cuenta[0][VIAS], REGLAS.deCalzada);
  assert.deepEqual(nuevos(f, g).map(({ n: _n, ...q }) => q), [{ t: "calzada", a: 0, h }, { t: "pueblo", a: 0, h, r: 0, l, p: gana }]);
  // quien cierra por sus propias calzadas también cobra las suyas
  f = hace(hace(g, "f"), "f");
  assert.equal(puntosDe(f, 1) - puntosDe(e, 1), gana[1]);
  // entre dos caminos igual de cortos, paga el que tiene más de quien lo cierra, y las calzadas de otros lados no cobran
  const otros = M.vecinos[h].filter((v) => M.vecinos[v].some((q) => M.junto[q])), libre = (de: number) => M.vecinos[de].find((v) => M.junto[v])!;
  if (otros.length > 1) for (const suyo of otros.slice(0, 2)) {
    const t = pon(mesa(), { [h]: { k: PUEBLO }, ...Object.fromEntries(otros.slice(0, 2).flatMap((v) => [[v, { k: MONTE, via: v === suyo ? 0 : 1 }], [libre(v), { k: MONTE, via: 1 }]])) });
    assert.ok(caminoA(t, h, 0).l.includes(suyo), `no fue por la suya (${suyo})`);
  }
});

test("calzadas: la casa, la aldea y el bien para el dueño de la calzada", () => {
  const [x, y, z] = CERCA, e = pon(mesa(), { [x]: { k: CAMPO, via: 1 }, [y]: { k: DESIERTO }, [z]: { k: FUENTE } });
  let f = hace(e, `k${x}`);
  assert.deepEqual([f.casa[x], f.alto[x], f.bienes, puntosDe(f, 0)], [0, 1, [[1, 1, 1], [2, 2, 2]], REGLAS.deCasa]);
  assert.deepEqual(nuevos(e, f)[0], { t: "casa", a: 0, h: x, q: 1, b: 2, n: e.ev + 1 });
  // la aldea cuesta 1 piedra y 2 trigos: le falta un trigo y no le alcanza para cambiar
  assert.equal(C.porQueNo!(f, 0, `a${x}`), "Te falta 1 trigo");
  f = hace({ ...f, bienes: [[2, 1, 1], [2, 2, 2]] }, `a${x}`);
  assert.deepEqual([f.alto[x], f.bienes[0], puntosDe(f, 0)], [2, [0, 0, 0], REGLAS.deCasa + REGLAS.deAldea]);
  assert.equal(C.porQueNo!(f, 0, `a${x}`), "Ya es una aldea.");
  // en el desierto vale el doble, y sobre la fuente no se puede
  assert.equal(puntosDe(hace(e, `k${y}`), 0), REGLAS.deCasa + REGLAS.deDesierto);
  assert.equal(C.porQueNo!(e, 0, `k${z}`), "Sobre una fuente no se levantan casas.");
  assert.equal(C.porQueNo!(f, 0, `k${x}`), "Ahí ya hay una casa.");
});

test("calzadas: pagar, lo que falta y lo que se avisa antes de confirmar", () => {
  assert.deepEqual(pago([1, 1, 0], REGLAS.casa), [0, 0, 0]);
  // si falta un bien, 2 del que más haya valen por 1
  assert.deepEqual(pago([3, 0, 0], REGLAS.casa), [0, 0, 0]);
  assert.deepEqual(pago([0, 5, 0], REGLAS.aldea), [0, 0, 0]);
  assert.equal(pago([0, 4, 0], REGLAS.aldea), null);
  assert.equal(pago([2, 0, 0], REGLAS.casa), null);
  assert.equal(loQueFalta([1, 0, 0], REGLAS.casa), "Te falta 1 piedra");
  assert.equal(loQueFalta([0, 0, 1], REGLAS.casa), "Te faltan 1 madera y 1 piedra");
  assert.equal(loQueFalta([0, 0, 0], REGLAS.aldea), "Te faltan 1 piedra y 2 trigos");
  assert.equal(loQueFalta([3, 0, 0], REGLAS.casa), null);
  const [x] = CERCA, e = pon(mesa(2, { bienes: [[0, 4, 1], [1, 1, 1]], encargos: ["monte", "regiones", "aldeas"], cumplidos: [[], [], []] }), { [x]: { k: MONTE, via: 1 }, [CERCA[1]]: { k: MONTE, de: 0 }, [CERCA[2]]: { k: MONTE, de: 0 } });
  assert.deepEqual(previa(e, `k${x}`), { paga: [0, 3, 0], cambios: ["Cambias 2 piedras por 1 madera"], puntos: 2, encargos: [0], vecino: 1, une: null });
  assert.deepEqual(previa(e, "o2"), { paga: [0, 0, 1], cambios: [], puntos: REGLAS.deAyuda, encargos: [], vecino: null, une: null });
  assert.deepEqual(previa(e, `x${CERCA[3]}`), { paga: [0, 0, 0], cambios: [], puntos: 0, encargos: [], vecino: null, une: null });
});

test("calzadas: por qué no se puede", () => {
  const [x] = CERCA, e = pon(mesa(), { [x]: { k: MONTE, via: 0 } }), no = (j: unknown, a = 0, m = e) => C.porQueNo!(m, a, j as string);
  assert.equal(no(`x${CERCA[1]}`), null);
  assert.equal(no(`x${CERCA[1]}`, 1), "Todavía no es tu turno.");
  assert.equal(no(`x${x}`), "Ese lugar ya está explorado.");
  assert.equal(no(`c${x}`), "Ahí ya hay una calzada.");
  assert.equal(no(`c${CERCA[1]}`), "Primero hay que explorar ese lugar.");
  assert.equal(no(`x${LEJOS.find((h) => !llega(e, h))}`), "Hasta ahí no llega ninguna calzada.");
  assert.equal(no(`a${x}`), "Ahí no tienes casa.");
  assert.equal(no(`x${CERCA[1]}`, 0, { ...e, trabajos: 0 }), "Ya hiciste tus cuatro trabajos.");
  assert.match(no(`c${M.centro}`)!, /Jerusalén/);
  assert.equal(no("o0", 0, { ...e, bienes: [[0, 1, 0], [0, 0, 0]] }), "De ese bien no tienes.");
  assert.equal(no("o1", 0, { ...e, ayudo: [true, false], llueve: true }), "Ya ayudaste, y la etapa ya está completa.");
  // lo que no es una jugada no rompe nada (llega de un teléfono)
  for (const j of ["", "x", "x-1", "x99", "x031", "o3", "k", "z1", "x1.5", null, 7, {}, ["x1"]]) {
    assert.ok(no(j), JSON.stringify(j));
    assert.equal(C.aplicar(e, 0, j as string, Math.random), e);
  }
});

test("calzadas: si se completa la etapa llueve para todos; si no, se recoge la mitad", () => {
  const [x, y] = CERCA, puesto = { [x]: { k: MONTE, de: 0, alto: 2 }, [y]: { k: CAMPO, de: 1, alto: 2 }, [LEJOS[0]]: { k: RUINAS, de: 1 } };
  const e = pon(mesa(2, { bienes: [[3, 0, 0], [0, 0, 0]] }), puesto);
  assert.equal(cupo(e), 2 + REGLAS.obra[5][0][1]);
  // ayuda J0 solo, tres veces: nada más la primera da puntos, y la etapa se completa
  let f = hace(hace(hace(e, "o0"), "o0"), "f");
  assert.deepEqual([f.obra, f.etapa, f.llueve, puntosDe(f, 0), f.veces], cupo(e) === 2 ? [0, 1, true, REGLAS.deAyuda, [1, 0]] : [2, 0, false, REGLAS.deAyuda, [1, 0]]);
  // J1 no ayudó, y su cosecha llega entera igual
  f = hace(f, "f");
  const c = nuevos(e, f).find((z) => z.t === "cosecha");
  assert.ok(c?.t === "cosecha" && c.llueve);
  assert.deepEqual(c.g, [[2, 0, 0], [0, 1, 2]]);
  assert.deepEqual(f.bienes[1], [0, 1, 2]);
  assert.deepEqual([f.cosecha, f.llueve, f.ayudo, f.obra], [2, false, [false, false], 0]);
  // sin la etapa: la mitad, y se pierde de lo que más hay
  f = hace(hace(e, "f"), "f");
  assert.deepEqual([f.bienes, f.etapa], [[[4, 0, 0], [0, 1, 1]], 0]);
  assert.deepEqual([recoge(e, 1, true), recoge(e, 1, false)], [[0, 1, 2], [0, 1, 1]]);
  // lo que se llevó a la obra no se pierde
  f = hace(hace(hace(e, "o0"), "f"), "f");
  assert.deepEqual([f.obra, f.etapa], [1, 0]);
  // la fuente de al lado suma uno, el desierto no da nada
  const v = M.vecinos[x].find((h) => h !== M.centro && h !== y && h !== LEJOS[0])!;
  assert.equal(rinde(pon(e, { [v]: { k: FUENTE } }), x), 3);
  assert.equal(rinde(pon(e, { [x]: { k: DESIERTO } }), x), 0);
});

test("calzadas: quien no ha ayudado puede hacerlo aunque ya llueva, y lo de más queda para la etapa que sigue", () => {
  const e = mesa(2, { ayudo: [true, false], obra: 0, etapa: 1, llueve: true, van: 1 });
  assert.ok(C.jugadasValidas(e, 1).includes("o0"));
  const f = hace(e, "o0");
  assert.deepEqual([f.obra, f.etapa, puntosDe(f, 1)], [1, 1, REGLAS.deAyuda]);
  // ya ayudó y ya llueve: no se puede echar más
  assert.ok(!C.jugadasValidas(f, 1).some((j) => j[0] === "o"));
  // cada etapa tiene su nombre, y la casa termina con la dedicación, en la partida larga y en la corta
  for (const n of [5, 3]) {
    assert.equal(REGLAS.obra[n].length, n);
    assert.equal(ETAPAS[REGLAS.obra[n].at(-1)![0]].id, "dedicacion");
    assert.equal(etapaDe(mesa(2, { cosechas: n, etapa: n })), null);
  }
});

test("calzadas: el turno se acaba solo cuando ya no queda nada por hacer", () => {
  let e = mesa(2, { bienes: [[1, 0, 0], [1, 1, 1]], trabajos: 1 });
  // con bienes, después del último trabajo todavía puede ayudar
  const f = hace(e, `x${CERCA[0]}`, sale(e, MONTE));
  assert.deepEqual([C.turnoDe(f), f.trabajos], [0, 0]);
  assert.deepEqual(C.jugadasValidas(f, 0), ["o0", "f"]);
  // sin bienes, pasa al que sigue
  e = mesa(2, { bienes: [[0, 0, 0], [1, 1, 1]], trabajos: 1 });
  assert.equal(C.turnoDe(hace(e, `x${CERCA[0]}`, sale(e, DESIERTO))), 1);
  // a quien se le acaba el reloj se le termina el turno entero
  assert.equal(C.jugadaPorTiempo!(mesa(3), 0), "f");
  assert.equal(C.turnoDe(hace(mesa(3), "f")), 1);
});

test("calzadas: las regiones, la fiesta y quién gana", () => {
  assert.deepEqual([[3, 1, 0], [2, 2, 1], [0, 0, 0], [1, 0, 0], [3, 1, 1]].map(repartoRegion), [[5, 2, 0], [3, 3, 0], [0, 0, 0], [5, 0, 0], [5, 2, 2]]);
  const [x, y, z] = CERCA, e = pon(mesa(2, { cosecha: 5, van: 1 }), { [x]: { k: MONTE, de: 0, alto: 2, via: 1 }, [y]: { k: MONTE, de: 0, via: 0 }, [z]: { k: CAMPO, de: 1 } });
  // si la última etapa se completó, 1 por casa con calzada y 2 por aldea; si no, la mitad
  assert.deepEqual([fiestaDe(e, 0, true), fiestaDe(e, 0, false), fiestaDe(e, 1, true)], [3, 2, 0]);
  const f = hace(e, "f");
  assert.ok(f.fin && C.turnoDe(f) === null && !C.jugadasValidas(f, 0).length);
  // primero la fiesta, que es la última cosecha, y después las regiones
  const t = nuevos(e, f).map((q) => q.t);
  assert.equal(t.slice(t.indexOf("fiesta")).join(" ").replace(/( region)+/, " region"), "fiesta region fin");
  const r = C.terminado(f)!;
  assert.deepEqual([r.ganadores, r.titulo], [[0], "¡Ganó J0!"]);
  assert.deepEqual(r.puntos, [puntosDe(f, 0), puntosDe(f, 1)]);
  // empate: gana quien ayudó en más cosechas y, si siguen iguales, ganan los dos
  const iguales = mesa(3, { fin: true, cuenta: [10, 10, 4].map((v) => CUENTA.map((_, i) => (i ? 0 : v))), veces: [2, 3, 5] });
  assert.deepEqual(ganadoresDe(iguales), [1]);
  assert.deepEqual(C.terminado(iguales)!.detalle, ["10 puntos", "10 puntos · con ayuda en más cosechas", "4 puntos"]);
  assert.deepEqual(C.terminado({ ...iguales, veces: [3, 3, 5] })!.titulo, "¡Empate! J0 y J1.");
  assert.ok(C.porQueNo!(iguales, 0, "f"));
});

test("calzadas: al final, lo que sobra va a la casa de Dios", () => {
  const casa = { [CERCA[0]]: { k: MONTE, de: 0, alto: 2, via: 0 } };
  // les sobran 9: completan el techo (4) y la dedicación (4), la fiesta es entera y nadie gana puntos por eso
  const e = pon(mesa(2, { cosecha: 5, van: 1, etapa: 3, bienes: [[2, 2, 1], [0, 0, 4]] }), casa), f = hace(e, "f");
  assert.deepEqual([f.etapa, f.obra, f.bienes, f.cuenta.map((c) => c[CUENTA.indexOf("La casa de Dios")])], [5, 1, [[0, 0, 0], [0, 0, 0]], [0, 0]]);
  assert.deepEqual(nuevos(e, f).slice(0, 3).map(({ n: _n, ...x }) => x), [{ t: "sobra", g: [5, 4] }, { t: "etapa", a: null, k: 3 }, { t: "etapa", a: null, k: 4 }]);
  assert.equal(f.cuenta[0][CUENTA.indexOf("La fiesta")], 2);
  // si no alcanza, queda donde iba
  const g = hace({ ...e, bienes: [[1, 0, 0], [1, 0, 0]] }, "f");
  assert.deepEqual([g.etapa, g.obra, g.llueve, g.cuenta[0][CUENTA.indexOf("La fiesta")]], [3, 2, false, 1]);
});

test("calzadas: los encargos dan más al primero, y una sola vez a cada quien", () => {
  const [x, y, z] = CERCA, e = pon(mesa(2, { encargos: ["desierto", "explora", "campo"], cumplidos: [[], [], []], bienes: [[2, 2, 0], [1, 1, 0]] }), { [x]: { k: DESIERTO }, [y]: { k: DESIERTO }, [z]: { k: DESIERTO } });
  let f = hace(e, `k${x}`);
  assert.deepEqual(nuevos(e, f).at(-1), { t: "encargo", a: 0, i: 0, p: REGLAS.encargo[0], n: f.ev });
  f = hace(f, `k${y}`);
  assert.deepEqual([f.cumplidos[0], f.cuenta[0][CUENTA.indexOf("Encargos")]], [[0], REGLAS.encargo[0]]);
  f = hace(hace(f, "f"), `k${z}`);
  assert.deepEqual([f.cumplidos[0], f.cuenta[1][CUENTA.indexOf("Encargos")]], [[0, 1], REGLAS.encargo[1]]);
  // todos se pueden cumplir: en el mapa grande y en el chico cabe lo que piden
  const todo = (n: number, k: (h: number) => number) => {
    const m = mapaPara(n);
    return pon(mesa(n, { exploro: Array(n).fill(12) }), Object.fromEntries(m.region.flatMap((r, h) => (r < 0 ? [] : [[h, m.pueblos.includes(h) ? { k: PUEBLO, via: 0 } : { k: k(h), de: k(h) === FUENTE ? undefined : 0, alto: 2, via: h % 3 ? 0 : 1 }]]))));
  };
  for (const n of [2, 4]) for (const [id, c] of Object.entries(ENCARGOS)) assert.ok([0, 1].some((v) => c.lleva(todo(n, (h) => (h + v) % 5), 0) >= c.meta), id);
  // cada partida trae tres distintos
  const sacados = new Set<string>();
  for (let s = 0; s < 200; s++) {
    const l = C.estadoInicial(sillas(2), azarConSemilla(s)).encargos;
    assert.equal(new Set(l).size, 3);
    l.forEach((id) => sacados.add(id));
  }
  assert.equal(sacados.size, Object.keys(ENCARGOS).length);
});

test("calzadas: la bolsa reparte todo el mapa y nadie sabe antes qué hay", () => {
  for (const n of [2, 4]) {
    const azar = azarConSemilla(3), b = bolsaPara(n), queda = [...b], sacados = [0, 0, 0, 0, 0];
    while (queda.some((x) => x)) {
      const k = saca(queda, azar);
      assert.ok(queda[k] > 0);
      queda[k]--;
      sacados[k]++;
    }
    assert.deepEqual(sacados, b);
  }
  // lo cubierto no está en la mesa ni en lo que llega al teléfono: solo −1 y cuántos quedan de cada uno
  const e = C.estadoInicial(sillas(4), azarConSemilla(8)), v = C.vistaPara(e, 1) as Record<string, unknown>;
  assert.deepEqual(new Set(e.terreno), new Set([-1, JERUSALEN]));
  assert.equal(C.estadoInicial(sillas(2), azarConSemilla(8)).terreno.filter((k) => k >= 0).length, 2);
  assert.ok(!("asientos" in v) && !("animaMs" in v) && "ev" in v && "eventos" in v);
  assert.deepEqual(Object.keys(v).sort(), Object.keys(e).filter((k) => k !== "asientos" && k !== "animaMs").sort());
});

/** Una partida entera de la computadora, revisando todo en cada jugada. */
function partida(n: number, semilla: number, nivel: NivelBot, op: Record<string, string> = {}) {
  let e = C.estadoInicial(sillas(n, nivel), azarDeJugada(semilla, 0), op);
  const azar = azarConSemilla(semilla), jugadas: [number, string][] = [];
  while (!C.terminado(e)) {
    const a = C.turnoDe(e)!, l = C.jugadasValidas(e, a), j = C.jugadaDeBot(e, a, nivel, azar);
    assert.ok(l.includes("f") && l.includes(j), `${j} no vale`);
    assert.ok(l.every((x) => x.length <= 3 && jugadaValida(C, e, a, x)) && new Set(l).size === l.length);
    assert.ok(C.jugadasValidas(e, (a + 1) % n).length === 0);
    const f = C.aplicar(e, a, j, azarDeJugada(semilla, jugadas.length + 1));
    assert.ok(f !== e && f.ev >= e.ev && f.bienes.flat().every((x) => x >= 0) && (f.fin || f.animaMs <= 8000));
    assert.equal(f.terreno.filter((k, h) => k < 0 && !mapaPara(n).pueblos.includes(h)).length, f.bolsa.reduce((s, x) => s + x, 0));
    // la pantalla encuentra en los avisos todo lo que pasó
    assert.ok(nuevos(e, f).length === f.ev - e.ev);
    e = f;
    jugadas.push([a, j]);
    assert.ok(jugadas.length < 400, "la partida no termina");
  }
  // se guarda en el teléfono: tiene que volver igual
  assert.deepEqual(JSON.parse(JSON.stringify(e)), e);
  return { e, jugadas };
}

test("calzadas: partidas enteras, sin atascos, y la misma semilla da la misma partida", () => {
  for (const [n, op] of [[2, {}], [3, {}], [4, {}], [2, { cosechas: "3" }], [4, { cosechas: "3" }]] as const)
    for (const nivel of ["facil", "normal"] as const) {
      const { e, jugadas } = partida(n, 11 + n, nivel, op), otra = partida(n, 11 + n, nivel, op);
      assert.deepEqual(otra, { e, jugadas });
      assert.ok(e.cosecha === (("cosechas" in op) ? 3 : 5) && e.orden.length === n);
      assert.ok(jugadas.length < 1600 && C.terminado(e)!.ganadores.length >= 1);
      // los puntos de cada quien son la suma de dónde salieron
      e.cuenta.forEach((c, a) => assert.equal(c.reduce((s, x) => s + x, 0), puntosDe(e, a)));
    }
});

test("calzadas: el servidor repite la partida y cuenta lo mismo", () => {
  const { e, jugadas } = partida(3, 77, "normal"), r = rejuega("calzadas", { nivel: "normal", semilla: 77, sillas: 3, opciones: {}, jugadas })!;
  assert.ok(r);
  const h = r.h, mias = jugadas.filter(([a]) => a === 0).map(([, j]) => j[0]);
  const de = (k: string) => mias.filter((j) => j === k).length;
  const unidos = mapaPara(3).pueblos.filter((x) => e.via[x] === 0).length;
  assert.deepEqual([h.exploradas ?? 0, h.calzadas ?? 0, h.pueblos ?? 0, h.casas ?? 0, h.aldeas ?? 0, h.cosechas ?? 0, h.etapas ?? 0, h.puntos], [de("x"), de("c"), unidos, de("k"), de("a"), e.veces[0], e.etapa, puntosDe(e, 0)]);
  // una jugada cambiada ya no es la misma partida
  assert.equal(rejuega("calzadas", { nivel: "normal", semilla: 77, sillas: 3, opciones: {}, jugadas: jugadas.slice(0, -1) }), null);
});

test("calzadas: la computadora no se pasa de su tope, no hace trampa y la difícil juega mejor", () => {
  const juega = (x: NivelBot, y: NivelBot, N: number) => {
    let gana = 0, mas = 0;
    for (let s = 1; s <= N; s++) {
      const azar = azarConSemilla(s * 7919);
      let e = C.estadoInicial(sillas(2), azar);
      while (!e.fin) {
        const a = C.turnoDe(e)!, nivel = a === s % 2 ? x : y, j = piensa(e, NIVELES[nivel], azar);
        mas = Math.max(mas, cuentas.mesas - NIVELES[nivel].tope);
        e = C.aplicar(e, a, j, azar);
      }
      gana += +C.terminado(e)!.ganadores.includes(s % 2);
    }
    // del último lugar que mira puede pasarse un poco, nunca más que las jugadas de una mesa
    assert.ok(mas < 400, `se pasó por ${mas}`);
    return gana / N;
  };
  assert.ok(juega("dificil", "facil", 30) > 0.6);
  // solo mira la mesa: con la misma a la vista, juega lo mismo, salga lo que salga después
  const e = mesa(2, { trabajos: 3 }, {});
  assert.equal(piensa(e, NIVELES.dificil, () => 0.1), piensa(e, NIVELES.dificil, () => 0.9));
  // y nunca se queda sin jugada, ni con la mesa llena
  const lleno = pon(mesa(2, { bienes: [[0, 0, 0], [0, 0, 0]] }), Object.fromEntries(M.region.flatMap((r, h) => (r < 0 ? [] : [[h, { k: FUENTE, via: 0 }]]))));
  assert.deepEqual(jugadasDe(lleno), ["f"]);
  for (const n of ["facil", "normal", "dificil"] as const) assert.equal(piensa(lleno, NIVELES[n], Math.random), "f");
  assert.ok(MS_C.cosecha > MS_C.explora && MS_C.explora > MS_C.turno);
});
