import { test } from "node:test";
import assert from "node:assert/strict";
import { azarConSemilla, type NivelBot } from "./mesa";
import { POOL } from "./mesa/pool";
import { cierra } from "./mesa/hechos";
import { LINEA, PUNTO, UNO, arma, lee, porQueNoVale, type EstadoPool, type Falta, type JugadaPool, type Puesta, type TiroPool } from "./mesa/pool-reglas";
import { ANCHO, Billar, D, LARGO, R, TRONERAS, VUELTA, bola, haciaDonde, rumbo, type Golpe, type Hecho } from "./mesa/pool-fisica";

const sillas = (bot: NivelBot | null = null) => [0, 1].map((n) => ({ n, nombre: `J${n}`, bot }));
const inicio = (opciones: Record<string, string> = {}, semilla = 1) => POOL.estadoInicial(sillas(), azarConSemilla(semilla), opciones) as EstadoPool;

const billar = (mesa: Puesta[]) => new Billar(mesa.map(([n, x, y]) => bola(n, x / UNO, y / UNO)));
const guarda = (b: Billar): Puesta[] => b.bolas.filter((q) => q.en < 0).map((q) => [q.n, Math.round(q.x * UNO), Math.round(q.y * UNO)]);
const golpeAlAzar = (azar: () => number): Golpe => ({ a: Math.floor(azar() * VUELTA), f: 1 + Math.floor(azar() * 1000), l: Math.floor(azar() * 201) - 100, h: Math.floor(azar() * 201) - 100 });

// ---------------------------------------------------------------- la física
test("pool: el mismo tiro da exactamente lo mismo dos veces", () => {
  const mesa = arma("ocho", azarConSemilla(3)), tiro = { a: 1234, f: 930, l: 35, h: -20 };
  const corre = () => {
    const b = billar(mesa);
    b.golpea(tiro);
    b.corre();
    return [b.t, b.bolas, b.hechos];
  };
  assert.deepStrictEqual(corre(), corre());
});

test("pool: la huella de la física no cambia", () => {
  const azar = azarConSemilla(2027);
  let huella = 0;
  for (let i = 0; i < 40; i++) {
    const b = billar(arma(i % 2 ? "nueve" : "ocho", azar));
    // la mitad son saques derechos y fuertes, para que se muevan muchas bolas
    const g = golpeAlAzar(azar);
    b.golpea(i < 20 ? { ...g, a: (Math.floor(azar() * 8000) - 4000 + VUELTA) % VUELTA, f: 700 + (g.f % 300) } : g);
    b.corre();
    for (const q of b.bolas) huella += (q.n + 1) * (Math.round(q.x * UNO) + 3 * Math.round(q.y * UNO) + 7 * q.en);
  }
  // Si este número cambia, cambió la física: las partidas guardadas ya no se verán igual (docs/pool.md).
  assert.equal(huella, 142212837);
});

test("pool: 200 tiros al azar dejan las bolas quietas, dentro de la mesa y sin encimarse", () => {
  const azar = azarConSemilla(11);
  let mesa = arma("ocho", azar);
  for (let i = 0; i < 200; i++) {
    if (mesa.length < 5 || mesa[0][0] !== 0 || i % 25 === 0) mesa = arma(i % 50 ? "nueve" : "ocho", azar);
    const b = billar(mesa), g = golpeAlAzar(azar);
    b.golpea(g);
    b.corre(41);
    assert.ok(b.t < 40, `tiro ${i}: sigue moviéndose a los ${b.t} s`);
    const quedan = b.bolas.filter((q) => q.en < 0);
    for (const q of quedan) assert.ok(Math.abs(q.x) <= LARGO && Math.abs(q.y) <= ANCHO, `tiro ${i}: la ${q.n} quedó fuera (${q.x}, ${q.y})`);
    quedan.forEach((p, k) => {
      for (const q of quedan.slice(k + 1)) {
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        // la holgura es por `arma` y por guardar en centésimas de milímetro (ver la prueba saltada de abajo)
        assert.ok(d >= D - 2e-5, `tiro ${i}: la ${p.n} y la ${q.n} a ${d} (mesa ${JSON.stringify(mesa)}, tiro ${JSON.stringify(g)})`);
      }
    });
    mesa = guarda(b);
  }
});

test("pool: arma no encima las bolas", () => {
  for (const mod of ["ocho", "nueve"] as const)
    for (let s = 0; s < 1000; s++) {
      const mesa = arma(mod, azarConSemilla(s));
      mesa.forEach(([n, x, y], k) => {
        for (const [m, u, v] of mesa.slice(k + 1)) assert.ok(Math.hypot(x - u, y - v) / UNO >= D - 1e-6, `${mod}, semilla ${s}: ${n} y ${m}`);
      });
    }
});

test("pool: la energía de movimiento no sube", () => {
  const azar = azarConSemilla(23);
  const energia = (b: Billar) => b.bolas.reduce((s, q) => s + (q.en < 0 ? (q.vx * q.vx + q.vy * q.vy) / 2 + (R * R * (q.wx * q.wx + q.wy * q.wy + q.wz * q.wz)) / 5 : 0), 0);
  for (let i = 0; i < 40; i++) {
    const b = billar(arma("ocho", azar)), g = golpeAlAzar(azar);
    b.golpea(g);
    let antes = energia(b), sigue = true;
    while (sigue && b.t < 40) {
      sigue = b.paso();
      const ahora = energia(b);
      assert.ok(ahora <= antes + 1e-3, `tiro ${i} ${JSON.stringify(g)}: a los ${b.t} s sube de ${antes} a ${ahora}`);
      antes = ahora;
    }
  }
});

test("pool: un saque fuerte abre la mesa entera", () => {
  let mueven = 0, orillas = 0;
  for (let s = 1; s <= 30; s++) {
    const mesa = arma("ocho", azarConSemilla(s)), b = billar(mesa);
    b.golpea({ a: 0, f: 1000, l: 0, h: 10 });
    b.corre();
    for (const q of b.bolas) {
      const p = mesa.find(([n]) => n === q.n)!;
      if (q.n && (q.en >= 0 || Math.hypot(q.x - p[1] / UNO, q.y - p[2] / UNO) > 0.25)) mueven++;
    }
    orillas += new Set(b.hechos.filter((h) => h.k === "banda" && h.a).map((h) => h.a)).size;
  }
  assert.ok(mueven / 30 > 11, `se mueven ${mueven / 30} de 15`);
  assert.ok(orillas / 30 > 8, `llegan a una banda ${orillas / 30}`);
});

test("pool: las pegadas se empujan todas a la vez y no se pierde nada del golpe", () => {
  // tres en fila, pegadas: la blanca le da a la primera y sale la última
  const fila = new Billar([bola(0, -0.3, 0), bola(1, 0, 0), bola(2, D + 1e-5, 0), bola(3, 2 * D + 2e-5, 0)]);
  fila.golpea({ a: 0, f: 400, l: 0, h: 0 });
  while (!fila.hechos.length) fila.paso();
  const [, uno, dos, tres] = fila.bolas;
  assert.ok(tres.vx > 5 * Math.abs(dos.vx) && tres.vx > 5 * Math.abs(uno.vx), `salen a ${uno.vx}, ${dos.vx} y ${tres.vx}`);
  assert.deepEqual(fila.hechos.filter((h) => h.k === "choque").map((h) => [h.a, h.k === "choque" && h.b]).slice(0, 3), [[0, 1], [1, 2], [2, 3]]);
  // lo que llevan entre todas es lo que llevaba la blanca
  const monton = billar(arma("ocho", azarConSemilla(5)));
  monton.golpea({ a: 900, f: 1000, l: 0, h: 0 });
  let lleva = [0, 0];
  while (!monton.hechos.length) (lleva = [monton.bolas[0].vx, monton.bolas[0].vy]), monton.paso();
  const suma = (k: "vx" | "vy") => monton.bolas.reduce((s, q) => s + q[k], 0);
  assert.ok(Math.abs(suma("vx") - lleva[0]) < 0.08 && Math.abs(suma("vy") - lleva[1]) < 0.08, `de ${lleva} a ${suma("vx")}, ${suma("vy")}`);
});

test("pool: al centro se queda, abajo regresa y arriba sigue", () => {
  /** Por dónde va la blanca 0,4 s después de pegarle de frente a otra, medido desde donde chocaron. */
  const despues = (h: number) => {
    const b = new Billar([bola(0, -0.25, 0), bola(1, 0, 0)]);
    b.golpea({ a: 0, f: 450, l: 0, h });
    while (!b.hechos.length) b.paso();
    const t = b.hechos[0].t;
    while (b.t < t + 0.4 && b.paso());
    return b.bolas[0].x - -D;
  };
  const [centro, abajo, arriba] = [despues(0), despues(-100), despues(100)];
  assert.ok(Math.abs(centro) < 0.12, `al centro: ${centro}`);
  assert.ok(abajo < -0.1, `abajo: ${abajo}`);
  assert.ok(arriba > 0.1, `arriba: ${arriba}`);
});

test("pool: el rumbo propio es el coseno y el seno", () => {
  for (let a = -VUELTA; a <= 2 * VUELTA; a += 997) {
    const [c, s] = rumbo(a), x = (a / VUELTA) * 2 * Math.PI;
    assert.ok(Math.abs(c - Math.cos(x)) < 1e-9 && Math.abs(s - Math.sin(x)) < 1e-9, `rumbo ${a}`);
  }
});

// ---------------------------------------------------------------- las reglas
const ARRIBA = VUELTA / 4;
const U = (m: number) => Math.round(m * UNO);
/** Una mesa puesta a mano, ya empezada. La blanca va en (0, 0) y el tiro derecho hacia arriba entra en la tronera 5. */
const puesta = (mesa: Puesta[], cambia: Partial<EstadoPool> = {}): EstadoPool => ({ ...inicio(), mesa, saque: false, mano: null, ...cambia });
const blanca: Puesta = [0, 0, 0];
const enLinea = (n: number): Puesta => [n, 0, U(0.3)];
const lejos = (n: number, i = 0): Puesta => [n, U(-0.7 + i * 0.12), U(-0.3)];
const derecho: TiroPool = { a: ARRIBA, f: 300, l: 0, h: 0 };
const LISAS: EstadoPool["grupos"] = ["lisas", "rayadas"];
const hace = (e: EstadoPool, j: JugadaPool) => {
  const a = e.turno;
  assert.equal(POOL.porQueNo!(e, a, j), null);
  return POOL.aplicar(e, a, j, azarConSemilla(1)) as EstadoPool;
};
const esFalta = (e: EstadoPool, j: JugadaPool, falta: Falta) => {
  const f = hace(e, j);
  assert.equal(f.ultimo!.falta, falta);
  assert.deepEqual([f.turno, f.gano, f.racha, f.faltas], [1, null, 0, [1, 0]], falta);
  assert.equal(f.mano, j === "tiempo" && e.saque ? "linea" : "libre", falta);
  assert.equal(f.mesa[0][0], 0, "la blanca sigue en la mesa");
  return f;
};

test("pool: cada falta le da la blanca en la mano al otro", () => {
  // la blanca sola por la tronera
  esFalta(puesta([blanca, lejos(1), lejos(8, 1)]), derecho, "blanca");
  esFalta(puesta([blanca, lejos(1), lejos(8, 1)]), { ...derecho, a: 0, f: 100 }, "nada");
  esFalta(puesta([blanca, enLinea(9), lejos(1), lejos(8, 1)], { grupos: LISAS }), derecho, "otra");
  // toca la suya tan suave que nada llega a la orilla
  esFalta(puesta([blanca, [1, 0, U(0.08)], lejos(8, 1)], { grupos: LISAS }), { ...derecho, f: 40 }, "banda");
  const saque = inicio();
  esFalta(saque, { a: 0, f: 250, l: 0, h: 0 }, "saque");
  esFalta(saque, "tiempo", "tiempo");
  const f = esFalta(puesta([blanca, lejos(1), lejos(8, 1)]), "tiempo", "tiempo");
  assert.deepEqual([f.mesa.length, f.tiros, POOL.esperaMs!(f) > 0], [3, 0, true]);
  // con la blanca en la mano, la pone donde quiera
  assert.equal(POOL.porQueNo!(f, 1, { ...derecho, x: U(0.5), y: 0 }), null);
});

test("pool: con la mesa abierta no se toca primero la 8", () => {
  esFalta(puesta([blanca, enLinea(8), lejos(1), lejos(9, 1)]), { ...derecho, f: 80 }, "otra");
});

test("pool: la primera que entra bien reparte lisas y rayadas", () => {
  for (const [n, grupos] of [[1, ["lisas", "rayadas"]], [12, ["rayadas", "lisas"]]] as const) {
    const f = hace(puesta([blanca, enLinea(n), lejos(2), lejos(8, 1), lejos(13, 2)]), derecho);
    assert.deepEqual([f.grupos, f.ultimo!.reparte, f.turno, f.metidas, f.racha], [grupos, grupos[0], 0, [1, 0], 1]);
  }
  // si la mete el otro, las suyas son las que metió
  const f = hace(puesta([blanca, enLinea(3), lejos(8), lejos(13, 1)], { turno: 1 }), derecho);
  assert.deepEqual(f.grupos, ["rayadas", "lisas"]);
});

test("pool: meter una propia sigue el turno; meter solo la del otro, no", () => {
  const propia = hace(puesta([blanca, enLinea(1), lejos(2), lejos(8, 1), lejos(9, 2)], { grupos: LISAS }), derecho);
  assert.deepEqual([propia.turno, propia.ultimo!.sigue, propia.mano, propia.metidas], [0, true, null, [1, 0]]);
  // toca la suya y esa empuja la del otro a la tronera
  const ajena = hace(puesta([blanca, [1, 0, U(0.12)], enLinea(9), lejos(2), lejos(8, 1)], { grupos: LISAS }), { ...derecho, f: 350 });
  assert.deepEqual([ajena.ultimo!.caen.map(([n]) => n), ajena.ultimo!.falta, ajena.turno, ajena.mano, ajena.metidas], [[9], null, 1, null, [0, 0]]);
});

test("pool: la 8 en el saque vuelve a la mesa", () => {
  const f = hace(puesta([blanca, enLinea(8), lejos(1), lejos(9, 1)], { saque: true }), derecho);
  assert.deepEqual([f.ultimo!.vuelve, f.gano, f.saque], [8, null, false]);
  assert.deepEqual(f.mesa.find(([n]) => n === 8), [8, PUNTO, 0]);
});

test("pool: la 8 bien metida gana", () => {
  const f = hace(puesta([blanca, enLinea(8), lejos(9), lejos(10, 1)], { grupos: LISAS }), derecho);
  assert.deepEqual([f.gano, f.porque, f.turno, f.mano], [0, "ocho", 0, null]);
  assert.deepEqual(POOL.terminado(f)!.ganadores, [0]);
  assert.equal(POOL.turnoDe(f), null);
  assert.equal(POOL.porQueNo!(f, 0, derecho), "La partida terminó.");
});

test("pool: la 8 antes de tiempo, con falta o en otra tronera pierde", () => {
  const pierde = (e: EstadoPool, j: JugadaPool, porque: string) => {
    const f = hace(e, j);
    assert.deepEqual([f.gano, f.porque], [1, porque]);
    assert.deepEqual(POOL.terminado(f)!.ganadores, [1]);
  };
  // le quedan lisas y la suya empuja la 8
  pierde(puesta([blanca, [1, 0, U(0.12)], enLinea(8), lejos(2), lejos(9, 1)], { grupos: LISAS }), { ...derecho, f: 350 }, "antes");
  // ya va por la 8, pero toca primero una rayada
  pierde(puesta([blanca, [9, 0, U(0.12)], enLinea(8), lejos(10)], { grupos: LISAS }), { ...derecho, f: 350 }, "falta");
  const canto = puesta([blanca, enLinea(8), lejos(9), lejos(10, 1)], { grupos: LISAS, canta: true });
  assert.equal(POOL.porQueNo!(canto, 0, derecho), "Toca la tronera donde va a entrar la 8.");
  pierde(canto, { ...derecho, t: 4 }, "tronera");
  const bien = hace(canto, { ...derecho, t: 5 });
  assert.deepEqual([bien.gano, bien.porque, bien.ultimo!.canto], [0, "ocho", 5]);
});

test("pool: bola 9, se toca primero la más baja y la 9 empujada gana", () => {
  const nueve = (mesa: Puesta[]) => puesta(mesa, { mod: "nueve" });
  esFalta(nueve([blanca, enLinea(3), lejos(1), lejos(9, 1)]), { ...derecho, f: 150 }, "otra");
  const f = hace(nueve([blanca, [1, 0, U(0.12)], enLinea(9), lejos(2)]), { ...derecho, f: 350 });
  assert.deepEqual([f.gano, f.porque, f.ultimo!.falta, f.ultimo!.combinadas], [0, "nueve", null, 1]);
});

test("pool: bola 9, la 9 con falta vuelve a la mesa y no gana", () => {
  const f = esFalta(puesta([blanca, enLinea(9), lejos(1), lejos(2, 1)], { mod: "nueve" }), derecho, "otra");
  assert.equal(f.ultimo!.vuelve, 9);
  assert.deepEqual(f.mesa.find(([n]) => n === 9), [9, PUNTO, 0]);
});

test("pool: la que vuelve a la mesa no cae encima de la blanca", () => {
  // la blanca le pega a la 8 de cerca y se queda en el punto, justo donde la 8 vuelve
  const dx = U(TRONERAS[2].x) - PUNTO, dy = U(TRONERAS[2].y), k = U(D + 0.002) / Math.hypot(dx, dy);
  const ocho: Puesta = [8, PUNTO + Math.round(dx * k), Math.round(dy * k)], tiro = { a: haciaDonde(dx, dy), f: 300, l: 0, h: 0 };
  for (const e of [puesta([[0, PUNTO, 0], lejos(1), ocho, lejos(9, 1)], { saque: true }), puesta([[0, PUNTO, 0], lejos(1), [9, ocho[1], ocho[2]]], { mod: "nueve" })]) {
    const f = hace(e, tiro), v = f.ultimo!.vuelve!, [, x, y] = f.mesa[0], [, bx, by] = f.mesa.find(([n]) => n === v)!;
    assert.equal(v, e.mod === "nueve" ? 9 : 8);
    assert.ok(Math.hypot(x - PUNTO, y) < U(D), `la blanca se fue a ${x}, ${y}`);
    assert.ok(Math.hypot(bx - x, by - y) >= U(D), `la ${v} quedó a ${Math.hypot(bx - x, by - y) / UNO} de la blanca`);
  }
});

test("pool: con la blanca en la mano, la puede dejar donde quedó aunque sea en la boca de una tronera", () => {
  const boca: Puesta = [0, -95151, -47745], e = puesta([boca, lejos(1), lejos(8, 1)], { mano: "libre" });
  assert.equal(POOL.porQueNo!(e, 0, { ...derecho, x: boca[1], y: boca[2] }), null);
  assert.equal(POOL.porQueNo!(e, 0, { ...derecho, x: boca[1], y: boca[2] - 1 }), "Ahí no cabe la blanca.");
});

test("pool: rozar la orilla de su tronera no es meterla por banda", () => {
  const por = (x: number, y: number, en: number) => {
    const van: Hecho[] = [{ t: 0.1, k: "choque", a: 0, b: 1, v: 1, x: 0, y: 0 }, { t: 0.2, k: "banda", a: 1, v: 1, boca: false, x, y }, { t: 0.3, k: "cae", a: 1, en, v: 1 }];
    return lee(van).conBanda.has(1);
  };
  // la de arriba a la derecha: sus bandas son la de arriba y la de la derecha
  assert.deepEqual([por(0.6, ANCHO, 2), por(LARGO, 0.2, 2), por(0.6, -ANCHO, 2), por(-LARGO, 0.2, 2)], [false, false, true, true]);
  // la de arriba en el medio: solo la de arriba
  assert.deepEqual([por(-0.2, ANCHO, 5), por(LARGO, 0.2, 5), por(-0.2, -ANCHO, 5)], [false, true, true]);
});

test("pool: ganar sin faltas cuenta aunque haya sido porque al otro se le fue la 8", () => {
  const f = hace(puesta([blanca, [1, 0, U(0.12)], enLinea(8), lejos(2), lejos(3, 2), lejos(9, 1)], { grupos: LISAS, canta: true }), { ...derecho, f: 350 });
  assert.deepEqual([f.gano, f.porque], [1, "antes"]);
  const quedan = f.mesa.filter(([n]) => n > 0 && n < 8).length, h = cierra("pool", f, 1, {}, POOL.terminado(f)!);
  assert.deepEqual([h.gano, h.limpias, h.ventaja, h.cantadas], [1, 1, quedan, undefined]);
  assert.equal(cierra("pool", { ...f, faltas: [0, 1] }, 1, {}, POOL.terminado(f)!).limpias, undefined);
  assert.equal(cierra("pool", f, 0, {}, POOL.terminado(f)!).limpias, undefined);
});

// ---------------------------------------------------------------- la basura
test("pool: con basura no truena ni cambia nada", () => {
  const saque = inicio(), fija = puesta([blanca, enLinea(1), lejos(8)]), t: TiroPool = { a: 0, f: 300, l: 0, h: 0 };
  const comun: unknown[] = [
    null, undefined, "tirar", "", 7, true, [], {}, { a: 0 }, { a: 0, f: 300, l: 0 },
    { ...t, a: 1.5 }, { ...t, f: 2.5 }, { ...t, l: 0.1 }, { ...t, h: -0.1 }, { ...t, a: "0" }, { ...t, f: null },
    { ...t, a: NaN }, { ...t, f: Infinity }, { ...t, h: -Infinity }, { ...t, a: -1 }, { ...t, a: VUELTA }, { ...t, f: 0 }, { ...t, f: 1001 }, { ...t, l: 101 }, { ...t, h: -101 },
    { ...t, t: 9 }, { ...t, t: -1 }, { ...t, t: 1.5 }, { ...t, t: null }, { ...t, x: 0 }, { ...t, y: 0 },
  ];
  const conMano: unknown[] = [
    { ...t, x: LINEA + 1, y: 0 }, { ...t, x: LINEA - 0.5, y: 0 }, { ...t, x: NaN, y: 0 }, { ...t, x: LINEA, y: Infinity }, { ...t, x: -U(LARGO), y: 0 }, { ...t, x: LINEA, y: U(ANCHO) }, { ...t, x: null, y: null },
    { ...t, x: saque.mesa[1][1], y: saque.mesa[1][2] },
  ];
  const prueba = (e: EstadoPool, j: unknown) => {
    const que = JSON.stringify(j) ?? "undefined", antes = JSON.stringify(e);
    assert.equal(typeof POOL.porQueNo!(e, 0, j as JugadaPool), "string", que);
    assert.equal(POOL.esValida!(e, 0, j as JugadaPool), false, que);
    assert.equal(POOL.aplicar(e, 0, j as JugadaPool, azarConSemilla(1)), e, que);
    assert.equal(JSON.stringify(e), antes, que);
  };
  for (const j of comun) prueba(saque, j), prueba(fija, j);
  for (const j of conMano) prueba(saque, j);
  // la blanca no se mueve sin tenerla en la mano, ni se pone encima de otra bola
  prueba(fija, { ...t, x: U(0.5), y: 0 });
  prueba({ ...fija, mano: "libre" }, { ...t, x: fija.mesa[1][1], y: fija.mesa[1][2] + 100 });
  // no es su turno
  for (const a of [1, 2, -1]) assert.equal(POOL.aplicar(saque, a, t, azarConSemilla(1)), saque);
});

// ---------------------------------------------------------------- la computadora
type Partida = { e: EstadoPool; peor: number };
/** Una partida entera entre dos niveles; revisa cada jugada. */
function partida(opciones: Record<string, string>, niveles: [NivelBot, NivelBot], semilla: number): Partida {
  const azar = azarConSemilla(semilla);
  let e = POOL.estadoInicial(sillas(niveles[0]), azar, opciones) as EstadoPool, peor = 0;
  for (let i = 0; e.gano === null; i++) {
    assert.ok(i < 400, `no termina: ${JSON.stringify(opciones)} ${niveles} semilla ${semilla}`);
    const a = e.turno, t0 = performance.now();
    const j = POOL.jugadaDeBot(e, a, niveles[a], azar) as JugadaPool;
    peor = Math.max(peor, performance.now() - t0);
    assert.equal(porQueNoVale(e, a, j), null, `${JSON.stringify(j)} en ${JSON.stringify(e.mesa)}`);
    assert.ok(JSON.stringify(j).length < 320);
    e = POOL.aplicar(e, a, j, azar) as EstadoPool;
  }
  return { e, peor };
}

for (const [nombre, opciones] of [["bola 8", { modalidad: "ocho" }], ["bola 9", { modalidad: "nueve" }], ["con canto", { modalidad: "ocho", canto: "cantada" }]] as const)
  for (const nivel of ["facil", "normal", "dificil"] as const)
    test(`pool: la computadora termina sus partidas (${nombre}, ${nivel})`, () => {
      for (let s = 0; s < 6; s++) {
        const p = partida(opciones, [nivel, nivel], 100 + s);
        assert.ok(p.peor < 400, `una jugada tardó ${Math.round(p.peor)} ms (semilla ${100 + s})`);
      }
    });

test("pool: difícil le gana a fácil al menos 7 de 10", () => {
  let ganadas = 0;
  for (let s = 0; s < 10; s++) {
    const niveles: [NivelBot, NivelBot] = s % 2 ? ["facil", "dificil"] : ["dificil", "facil"];
    const { e } = partida({ modalidad: "nueve" }, niveles, 500 + s);
    if (niveles[e.gano!] === "dificil") ganadas++;
  }
  assert.ok(ganadas >= 7, `ganó ${ganadas}`);
});

// ---------------------------------------------------------------- guardar y mandar
test("pool: el estado sobrevive a JSON y vistaPara no lleva asientos", () => {
  for (const opciones of [{ modalidad: "ocho", canto: "cantada" }, { modalidad: "nueve" }]) {
    const azar = azarConSemilla(77);
    let e = POOL.estadoInicial(sillas("normal"), azar, opciones) as EstadoPool;
    for (let i = 0; i < 12 && e.gano === null; i++) {
      const vuelta = JSON.parse(JSON.stringify(e)) as EstadoPool, j = POOL.jugadaDeBot(e, e.turno, "normal", azar) as JugadaPool;
      // JSON vuelve 0 al -0: se comparan como quedan escritos
      assert.equal(JSON.stringify(vuelta), JSON.stringify(e));
      assert.deepEqual(vuelta, e);
      assert.ok(JSON.stringify(j).length < 320, JSON.stringify(j));
      const sigue = POOL.aplicar(e, e.turno, j, azar) as EstadoPool;
      assert.equal(JSON.stringify(POOL.aplicar(vuelta, vuelta.turno, JSON.parse(JSON.stringify(j)), azar)), JSON.stringify(sigue));
      e = sigue;
      const v = POOL.vistaPara(e, 0) as object;
      assert.ok(!("asientos" in v));
      assert.ok(!JSON.stringify(v).includes('"asientos"'));
    }
  }
});
