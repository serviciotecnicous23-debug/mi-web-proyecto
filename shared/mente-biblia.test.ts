/** Los cinco juegos de la carpeta «De la Biblia»: que sus datos estén completos y que ningún tablero salga injusto o imposible. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import type { NivelBot } from "./mesa";
import { kilometros } from "./academia-atlas";
import { MENTE } from "./mente/todos";
import { empieza, juega, type InicioMente, type LenguaPistas } from "./mente/base";
import { MAPAS_DONDE, VIAJE, lugarDe, sucesosDe } from "./mente/donde";
import { arbolesDe, cabe } from "./mente/familias";
import { ESTANTE, PARTES, librosDe } from "./mente/libros";
import { VELO, personasDe } from "./mente/soy";
import { SIEGA, siembrasDe } from "./mente/trigo";

const LENGUAS: LenguaPistas[] = ["es", "en", "pt", "fr", "ht", "it", "de"], NIVELES: NivelBot[] = ["facil", "normal", "dificil"];
const cara = (id: string) => existsSync(new URL(`../client/public/arte-juegos/v1/retratos/${id}.webp`, import.meta.url)) && existsSync(new URL(`../client/public/arte-juegos/v1/retratos/cara/${id}.webp`, import.meta.url));
const pon = (id: string, semilla: number, nivel: NivelBot, opciones: Record<string, string> = {}): any => empieza(MENTE[id], { semilla, nivel, opciones: { l: "es", ...opciones } } as InicioMente);
const sinRepetir = (l: string[], que: string) => assert.equal(new Set(l).size, l.length, `${que}: ${l.filter((x, i) => l.indexOf(x) !== i)}`);

test("¿quién soy?: cada uno con su retrato y sus cinco pistas, los mismos en las siete lenguas", () => {
  for (const l of LENGUAS) {
    const v = personasDe(l);
    assert.deepEqual(v.map((x) => [x.id, x.s, x.g]), personasDe("es").map((x) => [x.id, x.s, x.g]));
    sinRepetir(v.map((x) => x.n), `nombres (${l})`);
    for (const x of v) {
      assert.ok(cara(x.id), x.id);
      assert.equal(x.p.length, 5, x.id);
      sinRepetir(x.p.map((p) => p.t), x.id);
      // nadie dice su propio nombre (como palabra entera)
      for (const p of x.p) assert.ok(!new RegExp(`(^|[^\\p{L}])${x.n}([^\\p{L}]|$)`, "u").test(p.t), `${l} ${x.n}: ${p.t}`);
    }
  }
});
test("¿quién soy?: entre los nombres está el suyo, y los otros hablan igual", () => {
  for (const nivel of NIVELES) for (let s = 1; s < 40; s++) {
    const e = pon("soy", s, nivel);
    assert.equal(e.van.length, VELO[nivel].n);
    for (const x of e.van) {
      assert.equal(x.ops.length, VELO[nivel].ops);
      assert.equal(x.ops[x.si], x.n);
      sinRepetir(x.ops, "nombres");
      const suyo = personasDe("es").find((y) => y.id === x.id)!;
      for (const o of x.ops) assert.equal(personasDe("es").find((y) => y.n === o)!.s, suyo.s);
    }
  }
});

test("¿dónde fue?: cada suceso cae dentro de su mapa y no dice el nombre del lugar", () => {
  for (const l of LENGUAS) assert.deepEqual(sucesosDe(l).map((x) => [x.m, x.l]), sucesosDe("es").map((x) => [x.m, x.l]));
  for (const x of sucesosDe("es")) {
    const [lon, lat] = lugarDe(x.l).en, [o, s, e, n] = MAPAS_DONDE[x.m].vista;
    assert.ok(lon > o && lon < e && lat > s && lat < n, `${x.l} se sale de ${x.m}`);
    assert.ok(!x.t.toLowerCase().includes(lugarDe(x.l).nombre.toLowerCase()), `${x.l}: ${x.t}`);
  }
});
test("¿dónde fue?: siempre salen los que tocan, lejos unos de otros, con cualquier mapa", () => {
  for (const mapa of ["todo", "israel", "antiguo", "pablo"]) for (const nivel of NIVELES) for (let s = 1; s < 25; s++) {
    const e = pon("donde", s, nivel, { mapa });
    assert.equal(e.van.length, VIAJE[nivel].n, `${mapa} ${nivel}`);
    if (mapa === "todo") assert.ok(e.van.some((x: any) => x.m === "israel"));
    e.van.forEach((x: any, i: number) => {
      for (const y of e.van.slice(i + 1)) if (x.m === y.m) assert.ok(kilometros(lugarDe(x.l).en, lugarDe(y.l).en) >= MAPAS_DONDE[x.m as "israel"].justo);
      if (nivel === "facil") {
        assert.ok(x.entre.includes(x.l) && x.entre.length >= 4, `${mapa} ${x.l}: ${x.entre}`);
        sinRepetir(x.entre, "puntos");
      }
    });
  }
});
test("¿dónde fue?: la pista encierra el lugar, y tocar lejos es un error que dice a cuánto quedó", () => {
  const e = pon("donde", 5, "normal"), p = MENTE.donde, s = e.van[0];
  assert.ok(juega(p, e, { p: 1 }, 1000));
  assert.ok(kilometros(s.ayuda, lugarDe(s.l).en) < MAPAS_DONDE[s.m as "israel"].vale * 0.95);
  const [o, sur] = MAPAS_DONDE[s.m as "israel"].vista;
  assert.ok(juega(p, e, { x: Math.round(o * 1000), y: Math.round(sur * 1000) }, 9000));
  assert.ok(s.bien === false && s.km > MAPAS_DONDE[s.m as "israel"].vale && e.puntos === 0 && e.quedan === VIAJE.normal.fallas - 1);
});

test("el trigo y la cizaña: en cada cesta hay de sobra, y ninguna carta cabe en las dos", () => {
  for (const l of LENGUAS) {
    const v = siembrasDe(l);
    assert.deepEqual(v.map((x) => [x.id, x.n, x.c[0].length, x.c[1].length, x.c.flat().map((c) => !!c[1])]), siembrasDe("es").map((x) => [x.id, x.n, x.c[0].length, x.c[1].length, x.c.flat().map((c) => !!c[1])]));
    for (const x of v) {
      assert.ok(x.c[0].length >= 7 && x.c[1].length >= 7, x.id);
      sinRepetir(x.c.flat().map((c) => c[0]), `${l} ${x.id}`);
    }
  }
  for (const nivel of NIVELES) for (let s = 1; s < 40; s++) {
    const e = pon("trigo", s, nivel);
    assert.equal(e.tandas.length, 3);
    for (const t of e.tandas) {
      const n = t.cartas.filter((c: any) => c.l === 0).length;
      assert.equal(t.cartas.length, SIEGA[nivel].n, t.id);
      assert.ok(n >= SIEGA[nivel].n / 2 - 1 && n <= SIEGA[nivel].n / 2 + 1, `${t.id}: ${n}`);
    }
  }
});

test("los sesenta y seis: están todos, y los tres estantes nunca se pisan", () => {
  for (const l of LENGUAS) {
    assert.equal(librosDe(l).length, 66);
    sinRepetir(librosDe(l).map((x) => x.n), l);
  }
  assert.equal(PARTES.reduce((s, p) => s + p.a - p.de, 0), 66);
  for (const parte of ["biblia", "antiguo", "nuevo"]) for (const nivel of NIVELES) for (let s = 1; s < 30; s++) {
    const e = pon("libros", s, nivel, { parte }), vistos: number[] = e.estantes.flatMap((x: any) => Array.from({ length: x.n }, (_, i) => x.de + i));
    sinRepetir(vistos.map(String), `${parte} ${nivel}`);
    const [de, a] = parte === "antiguo" ? [0, 39] : parte === "nuevo" ? [39, 66] : [0, 66];
    assert.ok(vistos.every((b) => b >= de && b < a), `${parte} ${nivel}: ${vistos}`);
    for (const x of e.estantes) assert.ok(x.faltan.length < x.n && x.faltan.length >= Math.min(ESTANTE[nivel].faltan, x.n - 1));
  }
});

test("las familias: cada árbol bien armado, con sus retratos, igual en las siete lenguas", () => {
  for (const l of LENGUAS) {
    const v = arbolesDe(l);
    assert.deepEqual(v.map((a) => [a.id, a.n, a.casas]), arbolesDe("es").map((a) => [a.id, a.n, a.casas]));
    for (const a of v) {
      sinRepetir(a.gente, `${l} ${a.id}`);
      assert.ok(a.casas.every((c, i) => c.de < i && c.g.length >= 1 && c.g.length <= 2));
      for (const r of a.retratos) assert.ok(!r || cara(r), r);
    }
  }
  for (const n of [1, 2, 3]) assert.ok(arbolesDe("es").filter((a) => a.n === n).length >= 3);
});
test("las familias: los hermanos sin hijos se pueden cambiar; los demás, no", () => {
  const a = arbolesDe("es").find((x) => x.id === "tribus")!, i = (n: string) => a.gente.indexOf(n), con = (...p: [string, string][]) => cabe(a, a.gente.map((n) => { const x = p.find(([en]) => en === n); return x ? i(x[1]) : null; }));
  assert.ok(con(["Rubén", "Zabulón"], ["Zabulón", "Rubén"]));
  // Bilha y Zilpa tienen dos cada una: se cambian de lugar, pero con sus hijos
  assert.ok(con(["Bilha", "Zilpa"], ["Dan", "Aser"]));
  assert.ok(!con(["Bilha", "Zilpa"], ["Dan", "Neftalí"]));
  assert.ok(!con(["Rubén", "José"]));
  assert.ok(!con(["Jacob", "Lea"]));
  const m = arbolesDe("es").find((x) => x.id === "moises")!, k = (n: string) => m.gente.indexOf(n);
  // en una pareja da igual quién va de cada lado
  assert.ok(cabe(m, m.gente.map((n) => (n === "Amram" ? k("Jocabed") : null))));
  assert.ok(!cabe(m, m.gente.map((n) => (n === "Aarón" ? k("Séfora") : null))));
});
