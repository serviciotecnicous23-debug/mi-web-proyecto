import { test } from "node:test";
import assert from "node:assert/strict";
import { azarConSemilla, jugadaValida, type Azar, type NivelBot } from "./mesa";
import { JUBILEO, JUBILEO_MESA as J, completo, costoCasa, duraJ, ritmoDe, jugadasJubileo, ladoVacio, patrimonio, precioDe, puedeConstruir, puedeVender, rentaDe, tierrasDe, valorEmpeno, vivos, type EstadoJubileo, type JugadaJubileo } from "./mesa/jubileo";
import { CAMINOS_J, CARCEL, CASILLAS, DE_GRUPO, ESTANQUES, GRUPOS, MAZOS, RENTA_CAMINO, RENTA_ESTANQUE, SE_COMPRAN, VUELTA, donde } from "./mesa/jubileo-tablero";

const sillas = (n: number, bot: NivelBot | null = null) => Array.from({ length: n }, (_, i) => ({ n: i, nombre: `J${i}`, bot }));
const mesa = (n = 2, cambia: Partial<EstadoJubileo> = {}, op: Record<string, string> = {}): EstadoJubileo => ({ ...(J.estadoInicial(sillas(n), azarConSemilla(5), { dura: "3", ...op }) as EstadoJubileo), ...cambia });
/** Los dados que salen, en orden; después, lo que diga la semilla. */
const dados = (...v: number[]): Azar => {
  const despues = azarConSemilla(9);
  return () => (v.length ? (v.shift()! - 0.5) / 6 : despues());
};
const de = (n: number, l: [number, number][]) => {
  const d: (number | null)[] = Array(VUELTA).fill(null);
  for (const [c, a] of l) d[c] = a;
  return d;
};
const hace = (e: EstadoJubileo, a: number, j: JugadaJubileo, azar: Azar = dados()) => {
  assert.ok(J.esValida!(e, a, j), `no vale ${JSON.stringify(j)} en ${e.fase}`);
  return J.aplicar(e, a, j, azar) as EstadoJubileo;
};
const ceros = () => Array(VUELTA).fill(0) as number[];

test("jubileo: el ritmo alarga o acorta todo lo que se cuenta, y una partida de antes sigue, tranquila", () => {
  const pasa = (ritmo?: string) => {
    const e = mesa(2, {}, ritmo ? { ritmo } : {});
    return hace(e, 0, { t: "tirar" }, dados(3, 4)).animaMs;
  };
  const [lento, medio, veloz] = [pasa("despacio"), pasa("tranquilo"), pasa("rapido")];
  assert.ok(lento > medio && medio > veloz, `${lento} ${medio} ${veloz}`);
  assert.equal(pasa(), medio);
  assert.equal(pasa("volando"), medio, "un ritmo que no existe es el de siempre");
  // lo que espera la sala es la suma de lo que dura cada cosa en la pantalla
  const e = mesa(2), f = hace(e, 0, { t: "tirar" }, dados(3, 4));
  assert.equal(f.animaMs, f.eventos.filter((x) => x.n > e.ev).reduce((s, x) => s + duraJ(x, 1), 0));
  const { ritmo: _r, ...deAntes } = e;
  assert.equal(ritmoDe(deAntes), 1);
  assert.equal(hace(deAntes as EstadoJubileo, 0, { t: "tirar" }, dados(3, 4)).animaMs, medio);
  assert.ok(!("ritmo" in (J.vistaPara(deAntes as EstadoJubileo, 0) as object)));
});

test("jubileo: las tarjetas dan tiempo de leerlas", () => {
  for (const [m, mazo] of Object.entries(MAZOS)) mazo.cartas.forEach((c, k) => {
    const ms = duraJ({ t: "carta", a: 0, m: m as keyof typeof MAZOS, k });
    assert.ok((c.titulo.length + c.texto.length) / ((ms - 1300) / 1000) <= 18, `${c.titulo}: ${ms}`);
  });
});

test("jubileo: el tablero está bien armado", () => {
  assert.equal(VUELTA, 40);
  assert.equal(CASILLAS[0].t, "salida");
  assert.ok(DE_GRUPO.every((g) => g.length === 3) && CAMINOS_J.length === 4 && ESTANQUES.length === 2);
  let antes = 0;
  for (const c of CASILLAS) {
    if (c.t !== "tierra") continue;
    // cada casa sube la renta, y las tierras valen más mientras más adelante
    c.renta.forEach((r, i) => assert.ok(!i || r > c.renta[i - 1], c.nombre));
    assert.ok(c.precio >= antes, c.nombre);
    antes = c.precio;
  }
  for (const c of CASILLAS) if ("ref" in c) assert.match(c.ref, /^[1-3]? ?[\p{L} ]+ \d+:\d+/u);
  const ids = CASILLAS.flatMap((c) => ("id" in c ? [c.id] : []));
  assert.equal(new Set(ids).size, ids.length);
  for (const m of Object.values(MAZOS)) {
    assert.equal(new Set(m.cartas.map((t) => t.id)).size, m.cartas.length);
    for (const t of m.cartas) {
      assert.match(t.ref, /\d+:\d+/, t.id);
      if (t.e.t === "va") assert.ok(donde(t.e.a) >= 0, t.id);
    }
    assert.equal(m.cartas.filter((t) => t.e.t === "libre").length, 1);
  }
});

test("jubileo: comprar, dejar pasar y la subasta", () => {
  const c = SE_COMPRAN.find((x) => x > 2 && x < 12 && CASILLAS[x].t === "tierra")!, [x, y] = c > 7 ? [6, c - 6] : [1, c - 1];
  let e = hace(mesa(), 0, { t: "tirar" }, dados(x, y));
  assert.deepEqual([e.pos[0], e.fase], [c, "comprar"]);
  const suya = hace(e, 0, { t: "comprar" });
  assert.deepEqual([suya.dueno[c], suya.dinero[0]], [0, JUBILEO.dinero - precioDe(c)]);
  // si no la compra, sale a subasta: la gana quien más ofrece, y solo paga esa persona
  e = hace(mesa(2, {}, { subasta: "si" }), 0, { t: "tirar" }, dados(x, y));
  e = hace(e, 0, { t: "dejar" });
  assert.equal(e.fase, "subasta");
  const uno = e.subasta!.toca, otro = 1 - uno;
  e = hace(e, uno, { t: "puja", q: 30 });
  assert.ok(!J.esValida!(e, otro, { t: "puja", q: 30 }), "hay que subir la oferta");
  e = hace(e, otro, { t: "puja", q: 50 });
  e = hace(e, uno, { t: "paso" });
  assert.deepEqual([e.dueno[c], e.dinero[otro], e.dinero[uno]], [otro, JUBILEO.dinero - 50, JUBILEO.dinero]);
  // y con la opción apagada no hay subasta
  e = hace(hace(mesa(2, {}, { subasta: "no" }), 0, { t: "tirar" }, dados(x, y)), 0, { t: "dejar" });
  assert.notEqual(e.fase, "subasta");
});

test("jubileo: la renta", () => {
  const [a, b, c] = DE_GRUPO[2], r = (CASILLAS[a] as { renta: number[] }).renta;
  assert.equal(rentaDe(mesa(2, { dueno: de(2, [[a, 0]]) }), a), r[0]);
  const todas = mesa(2, { dueno: de(2, [[a, 0], [b, 0], [c, 0]]) });
  assert.equal(rentaDe(todas, a), r[0] * 2);
  const casas = ceros();
  casas[a] = 3;
  assert.equal(rentaDe({ ...todas, casas }, a), r[3]);
  const empeno = ceros();
  empeno[a] = 50;
  assert.equal(rentaDe({ ...todas, empeno }, a), 0);
  const caminos = mesa(2, { dueno: de(2, CAMINOS_J.slice(0, 3).map((x) => [x, 1])) });
  assert.equal(rentaDe(caminos, CAMINOS_J[0]), RENTA_CAMINO[3]);
  assert.equal(rentaDe(mesa(2, { dueno: de(2, ESTANQUES.map((x) => [x, 1])) }), ESTANQUES[0], 9), RENTA_ESTANQUE[2] * 9);
  // y al caer, se paga sola
  const e = hace(mesa(2, { dueno: de(2, [[a, 1]]), pos: [a - 3, 0] }), 0, { t: "tirar" }, dados(1, 2));
  assert.deepEqual(e.dinero, [JUBILEO.dinero - r[0], JUBILEO.dinero + r[0]]);
});

test("jubileo: las casas se levantan y se venden parejo", () => {
  const [a, b, c] = DE_GRUPO[0], sinUna = mesa(2, { dueno: de(2, [[a, 0], [b, 0]]), fase: "cierre" });
  assert.ok(!puedeConstruir(sinUna, 0, a), "hacen falta las tres del color");
  let e = mesa(2, { dueno: de(2, [[a, 0], [b, 0], [c, 0]]), fase: "cierre" });
  assert.ok(completo(e, 0, 0));
  e = hace(e, 0, { t: "casa", c: a });
  assert.deepEqual([e.casas[a], e.dinero[0]], [1, JUBILEO.dinero - costoCasa(a)]);
  assert.ok(!puedeConstruir(e, 0, a), "las otras no pueden quedarse atrás");
  e = hace(hace(e, 0, { t: "casa", c: b }), 0, { t: "casa", c });
  e = hace(e, 0, { t: "casa", c: a });
  assert.ok(!puedeVender(e, 0, b) && puedeVender(e, 0, a));
  const antes = e.dinero[0];
  e = hace(e, 0, { t: "vende", c: a });
  assert.deepEqual([e.casas[a], e.dinero[0]], [1, antes + costoCasa(a) / 2]);
  // con casas no se empeña ni se cambia
  assert.ok(!J.esValida!(e, 0, { t: "empena", c: a }));
});

test("jubileo: empeñar da menos mientras más cerca está el año, y el jubileo lo perdona todo", () => {
  const c = DE_GRUPO[3][0], e = mesa(2, { dueno: de(2, [[c, 0]]), fase: "cierre" });
  assert.ok(valorEmpeno({ ...e, lamparas: 6 }, c) < valorEmpeno(e, c));
  let f = hace(e, 0, { t: "empena", c });
  assert.equal(f.dinero[0], JUBILEO.dinero + valorEmpeno(e, c));
  assert.ok(f.empeno[c] > 0);
  // la séptima lámpara se enciende al pasar por la salida
  f = { ...f, fase: "tirar", lamparas: JUBILEO.lamparas - 1, pos: [VUELTA - 2, CARCEL], preso: [0, 1], turno: 0 };
  const g = hace(f, 0, { t: "tirar" }, dados(1, 2));
  assert.deepEqual([g.jubileos, g.empeno[c], g.preso[1]], [1, 0, 0]);
  assert.ok(g.descanso > 0);
  assert.equal(g.eventos.find((x) => x.t === "jubileo")!.t, "jubileo");
});

test("jubileo: la cárcel", () => {
  // tres dobles seguidos
  let e = hace(mesa(2, { dobles: 2, otra: true }), 0, { t: "tirar" }, dados(4, 4));
  assert.deepEqual([e.pos[0], e.preso[0] > 0], [CARCEL, true]);
  const preso = mesa(2, { pos: [CARCEL, 0], preso: [1, 0] });
  e = hace(preso, 0, { t: "tirar" }, dados(2, 5));
  assert.deepEqual([e.pos[0], e.preso[0]], [CARCEL, 2]);
  e = hace(preso, 0, { t: "tirar" }, dados(3, 3));
  assert.deepEqual([e.pos[0], e.preso[0]], [CARCEL + 6, 0]);
  e = hace(preso, 0, { t: "fianza" });
  assert.deepEqual([e.dinero[0], e.preso[0]], [JUBILEO.dinero - JUBILEO.fianza, 0]);
  assert.ok(!J.esValida!(preso, 0, { t: "usar" }));
  e = hace({ ...preso, libres: [["providencia"], []] }, 0, { t: "usar" });
  assert.deepEqual([e.libres[0].length, e.preso[0]], [0, 0]);
});

test("jubileo: los tratos", () => {
  const [a] = DE_GRUPO[1], [b] = DE_GRUPO[2], e = mesa(3, { dueno: de(3, [[a, 0], [b, 1]]) });
  const da = { ...ladoVacio(), c: [a], q: 40 }, pide = { ...ladoVacio(), c: [b] };
  assert.ok(!J.esValida!(e, 0, { t: "trato", a: 1, da: pide, pide: da }), "nadie da lo que no es suyo");
  let f = hace(e, 0, { t: "trato", a: 1, da, pide });
  assert.equal(J.turnoDe(f), 1);
  const si = hace(f, 1, { t: "si" });
  assert.deepEqual([si.dueno[a], si.dueno[b], si.dinero.slice(0, 2), J.turnoDe(si)], [1, 0, [JUBILEO.dinero - 40, JUBILEO.dinero + 40], 0]);
  f = hace(f, 1, { t: "contra", da: pide, pide: { ...da, q: 90 } });
  assert.equal(J.turnoDe(f), 0);
  const no = hace(f, 0, { t: "no" });
  assert.deepEqual([no.dueno[a], no.dueno[b], no.fase], [0, 1, "tirar"]);
});

test("jubileo: quien no puede pagar sale, y todo pasa a quien le debía", () => {
  const [a, b, c] = DE_GRUPO[7], mia = DE_GRUPO[0][0], casas = ceros();
  casas[a] = casas[b] = casas[c] = 4;
  let e = mesa(2, { dueno: de(2, [[a, 1], [b, 1], [c, 1], [mia, 0]]), casas, pos: [a - 3, 0], dinero: [20, 500] });
  e = hace(e, 0, { t: "tirar" }, dados(1, 2));
  assert.equal(e.fase, "pagar");
  assert.ok(jugadasJubileo(e, 0).some((j) => j.t === "empena"));
  e = hace(e, 0, { t: "quiebra" });
  assert.deepEqual([e.fuera[0], e.dueno[mia], e.dinero[0]], [true, 1, 0]);
  assert.deepEqual(J.terminado(e)?.ganadores, [1]);
});

test("jubileo: partidas enteras de la computadora, sin trampas y sin trabarse", () => {
  const juntos: [NivelBot[], Record<string, string>][] = [
    [["facil", "normal", "dificil"], { dura: "2" }],
    [["normal", "normal"], { dura: "3", subasta: "no" }],
    [["dificil", "facil", "facil", "normal", "dificil", "facil"], { dura: "2", reparto: "3" }],
    [["normal", "dificil", "facil", "normal"], { dura: "0" }],
  ];
  for (const [niveles, op] of juntos) for (const semilla of [3, 77, 2026]) {
    const azar = azarConSemilla(semilla);
    let e = J.estadoInicial(niveles.map((bot, n) => ({ n, nombre: `J${n}`, bot })), azar, op) as EstadoJubileo, visto = 0;
    for (let k = 0; !J.terminado(e); k++) {
      assert.ok(k < 20000, "no termina");
      const a = J.turnoDe(e)!, j = J.jugadaDeBot(e, a, niveles[a], azar), antes = JSON.stringify(e);
      assert.ok(jugadaValida(J, e, a, j), JSON.stringify(j));
      const f = J.aplicar(e, a, j, azar) as EstadoJubileo;
      assert.equal(JSON.stringify(e), antes, "las reglas no tocan el estado de antes");
      e = f;
      assert.ok(e.dinero.every((q) => q >= 0 && Number.isInteger(q)), `dinero ${e.dinero}`);
      for (const x of e.eventos) {
        if (x.n <= visto) continue;
        assert.equal(x.n, visto + 1);
        visto = x.n;
        // los pasos, los pisos y las lámparas van en `k` (`n` es el número del evento)
        if (x.t === "mueve") assert.ok(Math.abs(x.k) <= VUELTA && x.k !== 0);
        if (x.t === "casa") assert.ok(x.k >= 1 && x.k <= JUBILEO.palacio);
        if (x.t === "lampara") assert.ok(x.k >= 1 && x.k <= JUBILEO.lamparas);
      }
      for (const c of SE_COMPRAN) assert.ok(!e.casas[c] || (e.dueno[c] !== null && !e.empeno[c]));
      // (la sala espera como mucho 60 segundos a que se cuente un turno)
      assert.ok(J.esperaMs!(e) * 1.4 <= 60000, `se tarda ${J.esperaMs!(e)}`);
    }
    const r = J.terminado(e)!;
    assert.ok(r.ganadores.length > 0);
    // gana quien más tiene entre los que siguen
    const mejor = Math.max(...vivos(e).map((a) => patrimonio(e, a)));
    assert.equal(patrimonio(e, r.ganadores[0]), mejor);
    assert.ok(SE_COMPRAN.length === vivos(e).reduce((s, a) => s + tierrasDe(e, a).length, 0) + SE_COMPRAN.filter((c) => e.dueno[c] === null).length);
  }
  assert.equal(GRUPOS.length, 8);
});
