import { test } from "node:test";
import assert from "node:assert/strict";
import { azarConSemilla, jugadaValida, type JuegoDeMesa, type NivelBot } from "./mesa";
import { REVERSI, cuentaReversi, voltea, type CasillaReversi } from "./mesa/reversi";
import { GRANERO, MANCALA, siembra } from "./mesa/mancala";
import { GO, KOMI, PASA, cuentaGo, pone, type EstadoGo, type PuntoGo } from "./mesa/go";
import { BACKGAMMON as BG, BARRA, movimientosBg, mueveBg, puedeBg, type EstadoBg, type FichasBg } from "./mesa/backgammon";

const sillas = (n = 2) => Array.from({ length: n }, (_, i) => ({ n: i, nombre: `J${i}`, bot: null }));
/** Una partida entera entre dos niveles: cada jugada vale y siempre termina. */
function partida<E, J, V>(j: JuegoDeMesa<E, J, V>, niveles: [NivelBot, NivelBot], semilla: number, opciones?: Record<string, string>) {
  const azar = azarConSemilla(semilla);
  let e = j.estadoInicial(sillas(), azar, opciones), n = 0;
  while (!j.terminado(e)) {
    const a = j.turnoDe(e)!;
    const x = j.jugadaDeBot(e, a, niveles[a], azar);
    assert.ok(jugadaValida(j, e, a, x), `${j.id}: jugada ${JSON.stringify(x)} en la vuelta ${n}`);
    e = j.aplicar(e, a, x, azar);
    assert.ok(++n < 1500, `${j.id} no termina`);
  }
  return { fin: j.terminado(e)!, e, n };
}

test("reversi: voltea en las ocho direcciones y solo lo encerrado", () => {
  const e = REVERSI.estadoInicial(sillas(), Math.random);
  assert.deepEqual(REVERSI.jugadasValidas(e, 0), [19, 26, 37, 44]);
  const s = REVERSI.aplicar(e, 0, 19, Math.random);
  assert.deepEqual([cuentaReversi(s.t), s.turno, s.ultima?.volteadas], [[4, 1], 1, [27]]);
  const t: CasillaReversi[] = new Array(64).fill(null);
  t[1] = t[2] = t[3] = 1;
  t[4] = 0;
  t[8] = t[16] = 1; // llega al borde sin cerrar: no se voltea
  assert.deepEqual(voltea(t, 0, 0), [1, 2, 3]);
  assert.equal(REVERSI.aplicar(e, 0, 0, Math.random), e);
});

test("reversi: quien no puede poner pasa solo, y termina cuando nadie puede", () => {
  const t: CasillaReversi[] = new Array(64).fill(0);
  t[0] = null;
  t[1] = 1;
  t[7] = null;
  t[6] = 1;
  const e = { ...REVERSI.estadoInicial(sillas(), Math.random), t, turno: 0 as const };
  const s = REVERSI.aplicar(e, 0, 0, Math.random);
  assert.deepEqual([s.turno, s.ultima?.paso, s.fin], [0, true, false]);
  const f = REVERSI.aplicar(s, 0, 7, Math.random);
  assert.deepEqual([f.fin, REVERSI.terminado(f)?.puntos], [true, [64, 0]]);
});

test("mancala: sembrar, repetir, capturar y guardar lo que queda", () => {
  const ini = MANCALA.estadoInicial(sillas(), Math.random).h;
  const a = siembra(ini, 0, 2);
  assert.deepEqual([a.h[2], a.h[3], a.h[6], a.ultima.repite], [0, 5, 1, true]);
  // la vuelta larga salta el granero del otro
  const l = siembra([0, 0, 0, 0, 0, 9, 0, 1, 1, 1, 1, 1, 1, 0], 0, 5);
  assert.deepEqual([l.h[13], l.h[0], l.ultima.camino.length, l.ultima.captura], [0, 1, 9, [1, 11]]);
  // la última en un hoyo propio vacío se lleva las de enfrente (el 1 mira al 11)
  const c = siembra([1, 0, 0, 0, 2, 0, 3, 0, 0, 0, 4, 5, 0, 0], 0, 0);
  assert.deepEqual([c.ultima.captura, c.h[6], c.h[11], c.h[1]], [[1, 11], 9, 0, 0]);
  // al vaciarse un lado, el otro guarda lo suyo
  const f = siembra([0, 0, 0, 0, 0, 1, 20, 0, 2, 0, 3, 0, 0, 10], 0, 5);
  assert.deepEqual([f.fin, f.h[6], f.h[13], f.ultima.barrida], [true, 21, 15, { de: [8, 10], a: 1 }]);
  assert.equal(f.h.reduce((s, x) => s + x, 0), 36);
});

const go9 = (dibujo: string): PuntoGo[] => dibujo.replace(/\s/g, "").split("").map((x) => (x === "x" ? 1 : x === "o" ? 2 : 0));
const goCon = (t: PuntoGo[], cambia: Partial<EstadoGo> = {}): EstadoGo => ({ ...GO.estadoInicial(sillas(), Math.random), t, ...cambia });

test("go: captura, suicidio y no repetir (ko)", () => {
  const t = go9(`.xo...... xo.o..... .xo...... ......... ......... ......... ......... ......... .........`);
  // las negras capturan en el 11 y las blancas no pueden volver a capturar enseguida
  const e = goCon(t), s = GO.aplicar(e, 0, 11, Math.random);
  assert.deepEqual([s.t[10], s.t[11], s.capturadas], [0, 1, [1, 0]]);
  assert.equal(GO.esValida!({ ...s, historia: [...s.historia] }, 1, 10), true); // sin historia de esa posición, valdría
  const con = goCon(t, { historia: [GO.estadoInicial(sillas(), Math.random).historia[0]] });
  const antes = GO.aplicar({ ...con, t: go9(`.xo...... xo.o..... .xo...... ......... ......... ......... ......... ......... .........`) }, 0, 80, Math.random);
  const ko0 = GO.aplicar(antes, 1, 79, Math.random), ko1 = GO.aplicar(ko0, 0, 11, Math.random);
  assert.equal(GO.esValida!(ko1, 1, 10), false);
  assert.match(GO.porQueNo!(ko1, 1, 10, 0) ?? "", /repetiría/);
  assert.ok(GO.vistaPara(ko1, 1).prohibidas.includes(10));
  // poner donde no queda ningún lugar libre no se puede
  assert.equal(pone(go9(`.x....... x........ ......... ......... ......... ......... ......... ......... .........`), 9, 0, 1), null);
});

test("go: la cuenta reconoce las piedras muertas y suma lo rodeado", () => {
  // dos muros: negras a la izquierda, blancas a la derecha, y una blanca perdida entre las negras
  const f = "...xo....", t = go9([f, f, ".o.xo....", f, f, f, f, f, f].join(" "));
  const c = cuentaGo(t, 9, azarConSemilla(3));
  assert.deepEqual(c.muertas, [19]);
  assert.deepEqual(c.puntos, [36, 45 + KOMI]);
  let e = goCon(t);
  e = GO.aplicar(GO.aplicar(e, 0, PASA, azarConSemilla(1)), 1, PASA, azarConSemilla(1));
  assert.deepEqual(GO.terminado(e)?.ganadores, [1]);
});

test("go: en «captura» gana quien junta cinco", () => {
  const e = goCon(go9(`.xo...... xo.o..... .xo...... ......... ......... ......... ......... ......... .........`), { captura: true, capturadas: [4, 0] });
  assert.deepEqual(GO.terminado(GO.aplicar(e, 0, 11, Math.random))?.ganadores, [0]);
});

const bg = (yo: Record<number, number>, el: Record<number, number>): FichasBg => {
  const l = (o: Record<number, number>) => {
    const r = Array.from({ length: 26 }, (_, d) => o[d] ?? 0);
    r[0] = 15 - r.reduce((s, x) => s + x, 0);
    return r;
  };
  return [l(yo), l(el)];
};
test("backgammon: bloqueos, comer, la barra y sacar", () => {
  const f = bg({ 13: 2, 6: 1 }, { 16: 2, 18: 1, 1: 3 });
  assert.equal(puedeBg(f, 0, 13, 4), false); // 13 - 4 = 9, que para el otro es 16: hay dos
  assert.equal(puedeBg(f, 0, 13, 6), true);
  assert.equal(mueveBg(f, 0, 13, 6), true); // 7 es 18 para el otro: había una sola
  assert.deepEqual([f[1][18], f[1][BARRA], f[0][7]], [0, 1, 1]);
  assert.equal(puedeBg(f, 1, 1, 1), false); // con una en la barra, primero la entra
  assert.equal(puedeBg(f, 1, BARRA, 3), true);
  const c = bg({ 5: 1, 3: 2 }, { 24: 2 });
  assert.equal(puedeBg(c, 0, 5, 6), true);
  assert.equal(puedeBg(c, 0, 3, 6), false); // primero la más lejana
  assert.equal(puedeBg(c, 0, 3, 3), true);
});

test("backgammon: hay que usar los dos dados; si no se puede, el más grande", () => {
  // con 6 y 1: jugar el 1 con la de 10 dejaría sin 6 (el 3, el 6 y el 7 están cerrados); solo vale lo que usa los dos
  const f = bg({ 10: 1, 13: 1 }, { 22: 2, 19: 2, 18: 2 });
  assert.deepEqual(movimientosBg(f, 0, [6, 1]).sort((x, y) => x.n - y.n), [{ d: 13, n: 1 }, { d: 10, n: 6 }]);
  // una sola ficha y solo un dado sirve en total: el grande
  const una = bg({ 14: 1 }, { 20: 2 }); // 14 - 5 - 4 = 5, que para el otro es 20: hay dos
  assert.deepEqual(movimientosBg(una, 0, [5, 4]), [{ d: 14, n: 5 }]);
});

test("backgammon: tirar, mover, pasar el turno y ganar", () => {
  const dados = (...v: number[]) => () => (v.shift()! - 0.5) / 6;
  const ini: EstadoBg = { ...BG.estadoInicial(sillas(), () => 0), turno: 0 };
  const t = BG.aplicar(ini, 0, { t: "tirar" }, dados(3, 3));
  assert.deepEqual([t.fase, t.quedan], ["mover", [3, 3, 3, 3]]);
  const cerrado: EstadoBg = { ...ini, f: bg({ [BARRA]: 1, 6: 14 }, { 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2 }) };
  const p = BG.aplicar(cerrado, 0, { t: "tirar" }, dados(2, 5));
  assert.deepEqual([p.turno, p.fase, p.eventos.slice(-2).map((x) => x.t)], [1, "tirar", ["paso", "turno"]]);
  const casi: EstadoBg = { ...ini, f: bg({ 2: 1 }, { 5: 3 }), fase: "mover", dados: [6, 4], quedan: [6, 4] };
  const g = BG.aplicar(casi, 0, { d: 2, n: 6 }, Math.random);
  assert.deepEqual([g.fase, BG.terminado(g)?.ganadores, BG.terminado(g)?.detalle[1]], ["fin", [0], "Sacó 12 de 15"]);
});

for (const [j, bueno, o] of [[REVERSI, "normal"], [MANCALA, "dificil", { piedras: "3" }], [BG, "dificil"]] as [JuegoDeMesa<any, any, any>, NivelBot, Record<string, string>?][])
  test(`${j.id}: las partidas entre computadoras valen y terminan, y el ${bueno} gana más que el fácil`, () => {
    let gana = 0;
    for (let k = 0; k < 6; k++) {
      const silla = k % 2;
      const { fin } = partida(j, silla ? ["facil", bueno] : [bueno, "facil"], 40 + k, o);
      if (fin.ganadores.includes(silla)) gana++;
    }
    assert.ok(gana >= 4, `ganó ${gana} de 6`);
  });
test("reversi: el difícil también gana al fácil", () => assert.deepEqual(partida(REVERSI, ["dificil", "facil"], 7).fin.ganadores, [0]));
test("go: las partidas entre computadoras valen y terminan, y el normal gana al fácil", () => {
  let gana = 0;
  for (let k = 0; k < 2; k++) if (partida(GO, k ? ["facil", "normal"] : ["normal", "facil"], 9 + k).fin.ganadores.includes(k)) gana++;
  assert.ok(gana >= 1);
  partida(GO, ["facil", "facil"], 5, { modo: "captura" });
});
