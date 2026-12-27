// El atlas de la academia: que cada mapa esté bien escrito, que sus lugares y sus caminos caigan donde deben y que cada
// lección con apoyos los reciba en su sitio. (Las costas están en client/src/components/academia/atlas/tierra.ts.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { aLat, aX, aY, dentroDe as dentro, encuadrar, encuadreDe, kilometros, type Coordenada } from "@shared/academia-atlas";
import { leccionPorId, parsearCita } from "@shared/academia";
import { ISLAS, LAGOS, MARES, RIOS } from "../client/src/components/academia/atlas/tierra";
import { ALFABETOS, armarAlfabeto } from "./academia/alfabetos";
import { APOYOS, apoyosDe } from "./academia/apoyos";
import { armarMapa, enCoordenadas, lugaresDe, MAPAS } from "./academia/atlas/index";
import { LUGARES } from "./academia/atlas/lugares";
import { problemasDeMapa } from "./academia/atlas/validar";
import { CONTENIDO } from "./academia/index";
import { problemasDeBloque } from "./academia/validar-bloques";
import type { LugarDef } from "./academia/atlas/tipos";

const enElAgua = (p: Coordenada): boolean => MARES.some((m) => dentro(p, m)) && !ISLAS.some((i) => dentro(p, i));
/** Los puntos de una línea, cada `km` más o menos. */
function* aLoLargo(linea: readonly Coordenada[], km: number): Generator<Coordenada> {
  for (let i = 1; i < linea.length; i++) {
    const [a, b] = [linea[i - 1], linea[i]];
    const n = Math.max(1, Math.ceil(kilometros(a, b) / km));
    for (let k = 0; k <= n; k++) yield [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n];
  }
}

test("las cuentas del mapa: ida y vuelta, encuadres y distancias", () => {
  for (const lat of [-10, 0, 31.777, 41.9, 60]) assert.ok(Math.abs(aLat(aY(lat)) - lat) < 1e-9);
  assert.ok(aY(40) < aY(30), "el norte queda arriba");
  const cam = encuadrar([30, 30, 40, 40], 300, 200);
  assert.ok(aX(30) * cam.k + cam.dx >= -0.01 && aX(40) * cam.k + cam.dx <= 300.01 && aY(40) * cam.k + cam.dy >= -0.01 && aY(30) * cam.k + cam.dy <= 200.01, "todo cabe");
  const dist = kilometros(LUGARES.jerusalen.en, LUGARES.belen.en);
  assert.ok(dist > 7 && dist < 10, `de Jerusalén a Belén hay unos 8 km (dio ${dist})`);
  assert.ok(Math.abs(kilometros(LUGARES.jerusalen.en, LUGARES.roma.en) - 2300) < 60, "de Jerusalén a Roma hay unos 2.300 km");
  const [o, s, e, n] = encuadreDe([[35, 31], [35.1, 31.1]], 0, 2);
  assert.ok(e - o >= 2 && n - s >= 1.5, "nunca se acerca de más");
});

test("el diccionario no repite un lugar: dos con el mismo nombre van lejos uno del otro", () => {
  const todos = Object.entries(LUGARES) as [string, LugarDef][];
  for (const [a, x] of todos) for (const [b, y] of todos) if (a < b && x.nombre === y.nombre) assert.ok(kilometros(x.en, y.en) > 20, `${a} y ${b} son el mismo lugar`);
});

test("los lugares del diccionario están en tierra firme (o en su isla), y los puertos junto al mar", () => {
  for (const [id, l] of Object.entries(LUGARES) as [string, LugarDef][]) {
    assert.match(id, /^[a-z]+(-[a-z]+)*$/, id);
    assert.ok(l.en[0] > -10 && l.en[0] < 60 && l.en[1] > 12 && l.en[1] < 55, `${id}: fuera del mundo de la Biblia`);
    if (enElAgua(l.en)) {
      const cerca = [...MARES, ...ISLAS].some((m) => m.some((q) => kilometros(q, l.en) < 14));
      assert.ok(cerca, `${id} (${l.nombre}) cae en el mar`);
    }
    if (LAGOS.some((x) => dentro(l.en, x.ring))) assert.fail(`${id} (${l.nombre}) cae dentro de un lago`);
  }
  const alMar = (id: keyof typeof LUGARES) => Math.min(...[...MARES, ...ISLAS].flatMap((m) => m.map((q) => kilometros(q, LUGARES[id].en))));
  for (const id of ["cesarea", "jope", "tiro", "sidon", "tolemaida", "seleucia", "troas", "neapolis", "cencrea", "siracusa", "puteoli", "alejandria", "patmos", "malta"] as const) {
    assert.ok(alMar(id) < 25, `${id} es puerto y quedó a ${Math.round(alMar(id))} km del mar`);
  }
  // y el Jordán separa como en la Biblia: Jericó al occidente, el Nebo al oriente
  const jordan = RIOS.find((r) => r.id === "jordan")!.linea;
  const enFrente = (lat: number) => jordan.reduce((a, b) => (Math.abs(b[1] - lat) < Math.abs(a[1] - lat) ? b : a))[0];
  for (const id of ["jerico", "gilgal", "siquem", "escitopolis"]) if (id in LUGARES) assert.ok((LUGARES as Record<string, LugarDef>)[id].en[0] < enFrente((LUGARES as Record<string, LugarDef>)[id].en[1]), `${id} va al occidente del Jordán`);
  for (const id of ["gadara", "peniel", "sucot"] as const) assert.ok(LUGARES[id].en[0] > enFrente(LUGARES[id].en[1]), `${id} va al oriente del Jordán`);
});

for (const m of MAPAS.values()) {
  test(`mapa ${m.id}: bien escrito`, () => {
    assert.deepEqual(problemasDeMapa(m), []);
  });
  test(`mapa ${m.id}: por mar no pisa tierra y por tierra no cruza el mar`, () => {
    const fallos: string[] = [];
    for (const c of m.capas) for (const p of c.paradas) for (const t of p.tramos ?? []) {
      const puntas = t.por.filter((x) => typeof x === "string").map(enCoordenadas);
      const linea = t.por.map(enCoordenadas);
      for (const q of aLoLargo(linea, 6)) {
        if (puntas.some((x) => kilometros(x, q) < 16)) continue; // (el puerto y su entrada)
        if ([linea[0], linea[linea.length - 1]].some((x) => kilometros(x, q) < 5)) continue; // (la playa donde se cambia de camino a barco)
        if (enElAgua(q) !== !!t.mar) { fallos.push(`${c.id} / ${p.titulo}: ${q.map((v) => v.toFixed(2)).join(",")} ${t.mar ? "está en tierra" : "está en el mar"}`); break; }
      }
    }
    assert.deepEqual(fallos, []);
  });
}

test("los apoyos: cada uno en una lección que existe, después de uno de sus bloques, y con lo que pide", () => {
  for (const [id, lista] of Object.entries(APOYOS)) {
    assert.ok(leccionPorId(id), `la lección ${id} existe`);
    const c = CONTENIDO.get(id);
    assert.ok(c, `${id} tiene contenido`);
    for (const a of lista) {
      assert.ok(a.tras >= -1 && a.tras < c.bloques.length, `${id}: el bloque ${a.tras} no existe (hay ${c.bloques.length})`);
      // (ni pegado a un subtítulo, ni entre un versículo y el párrafo que lo explica)
      const [antes, despues] = [c.bloques[a.tras], c.bloques[a.tras + 1]];
      assert.notEqual(antes?.t, "subtitulo", `${id}: el apoyo va justo después de un subtítulo (${a.tras})`);
      assert.ok(!(antes?.t === "versiculo" && despues?.t === "parrafo"), `${id}: el apoyo separa un versículo de su explicación (${a.tras})`);
      if ("bloque" in a) {
        assert.deepEqual(problemasDeBloque(a.bloque), [], `${id}: ${"titulo" in a.bloque ? a.bloque.titulo : a.bloque.t}`);
        // toda cita entre paréntesis existe y lleva al capítulo
        for (const [, cita] of JSON.stringify(a.bloque).matchAll(/\(((?:[1-3] )?[A-ZÉ][a-zéíóú]+ \d[^()]*)\)/g)) {
          for (const ref of cita.split("; ")) {
            const uno = ref.replace(/( (y|al|a)|,) .*$/, "");
            assert.ok(parsearCita(uno.includes(":") ? uno : `${uno}:1`), `${id}: ${ref}`);
          }
        }
      }
      if ("fichas" in a) assert.equal(a.fichas.reduce((n, g) => n + g.cuantas, 0), a.bloque.filas.length, `${id}: los grupos no suman las filas`);
      if (!("mapa" in a)) continue;
      const m = MAPAS.get(a.mapa);
      assert.ok(m, `${id}: el mapa ${a.mapa} no existe`);
      for (const capa of a.capas ?? []) assert.ok(m.capas.some((x) => x.id === capa), `${id}: el mapa ${a.mapa} no tiene la capa ${capa}`);
    }
    const vistos = apoyosDe(id);
    assert.equal(vistos.length, lista.length);
    assert.ok(JSON.stringify(vistos).length < 60_000, `${id}: los apoyos pesan demasiado`);
  }
});

test("el mapa armado lleva cada cita con su enlace y todos los lugares que nombra", () => {
  for (const m of MAPAS.values()) {
    const v = armarMapa(m);
    const ids = new Set(v.lugares.map((l) => l.id));
    assert.deepEqual([...ids].sort(), lugaresDe(m).sort());
    for (const c of v.capas) for (const p of c.paradas) {
      for (const id of [...p.lugares, ...p.depaso]) assert.ok(ids.has(id));
      for (const r of p.refs) assert.ok(r.enlace && parsearCita(r.ref), `${m.id}: ${r.ref}`);
    }
    // con una sola capa, solo sus lugares
    const una = armarMapa(m, { capas: [m.capas[0].id] });
    assert.equal(una.capas.length, 1);
    assert.ok(una.lugares.length <= v.lugares.length);
  }
});

test("los alfabetos: completos, con los nombres de su lección y las palabras escritas con sus letras", () => {
  for (const [lengua, cuantas, leccion] of [["griego", 24, "n5-idiomas-3"], ["hebreo", 22, "n5-idiomas-2"]] as const) {
    const a = armarAlfabeto(lengua);
    const texto = JSON.stringify(CONTENIDO.get(leccion)).toLowerCase();
    assert.equal(a.letras.length, cuantas);
    assert.equal(new Set(a.letras.flatMap((l) => l.signos)).size, a.letras.flatMap((l) => l.signos).length, `${lengua}: ningún signo se repite`);
    for (const l of a.letras) assert.ok(texto.includes(l.nombre), `${lengua}: la lección no nombra ${l.nombre}`);
    for (const p of a.palabras) {
      assert.ok(p.letras.length >= 3 && p.letras.every((l) => l.cual >= 0), `${lengua}: ${p.leida} lleva una letra que no está en la tabla`);
      assert.ok(texto.includes(p.leida.toLowerCase()), `${lengua}: la lección no enseña ${p.leida}`);
    }
    // la forma final solo va al final de la palabra
    for (const p of a.palabras) p.letras.forEach((l, i) => {
      const signos = a.letras[l.cual].signos;
      const final = lengua === "griego" ? signos[2] : signos[1];
      if (final) assert.equal(l.signo === final, i === p.letras.length - 1, `${lengua}: ${p.leida}, letra ${i + 1}`);
    });
    assert.ok(ALFABETOS[lengua].palabras.length >= 6);
  }
});
