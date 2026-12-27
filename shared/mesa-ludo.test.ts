import { test } from "node:test";
import assert from "node:assert/strict";
import { azarConSemilla, jugadaValida } from "./mesa";
import { CASA } from "./mesa/parchis";
import { LUDO, LUDO_MESA as L, META_LUDO, casillaLudo, movimientosLudo, type EstadoLudo } from "./mesa/ludo";

const sillas = (n: number) => Array.from({ length: n }, (_, i) => ({ n: i, nombre: `J${i}`, bot: null }));
const dado = (v: number) => () => (v - 0.5) / 6;
const mesa = (n = 2, cambia: Partial<EstadoLudo> = {}): EstadoLudo => ({ ...L.estadoInicial(sillas(n), Math.random, {}), ...cambia });

test("ludo: se sale con un 6, y con 1 o 6 en la partida rápida", () => {
  let e = L.aplicar(mesa(), 0, { t: "tirar" }, dado(5));
  assert.equal(e.turno, 1);
  e = L.aplicar(mesa(), 0, { t: "tirar" }, dado(6));
  assert.equal(e.fase, "mover");
  e = L.aplicar(e, 0, { f: 0, n: 6 }, dado(1));
  assert.deepEqual([e.fichas[0][0], e.turno, e.fase], [0, 0, "tirar"]);
  const r = L.aplicar(L.estadoInicial(sillas(2), Math.random, { salir: "1" }), 0, { t: "tirar" }, dado(1));
  assert.equal(r.fase, "mover");
});

test("ludo: comer manda a casa y da otra tirada; en lo seguro y en dos juntas no se come", () => {
  // el azul (color 2) sale en la 26: la ficha amarilla en 28 está a dos pasos de su salida
  const e = mesa(2, { fichas: [[28, CASA, CASA, CASA], [0, CASA, CASA, CASA]], turno: 1, fase: "mover", dado: 2 });
  assert.equal(casillaLudo(0, 28), casillaLudo(2, 2));
  const s = L.aplicar(e, 1, { f: 0, n: 2 }, dado(1));
  assert.deepEqual([s.fichas[0][0], s.turno, s.comio[1]], [CASA, 1, 1]);
  const juntas = mesa(2, { fichas: [[28, 28, CASA, CASA], [0, CASA, CASA, CASA]], turno: 1, fase: "mover", dado: 2 });
  assert.equal(movimientosLudo(juntas, 1).length, 0);
  const seguro = mesa(2, { fichas: [[34, CASA, CASA, CASA], [0, CASA, CASA, CASA]], turno: 1, fase: "mover", dado: 6 });
  assert.equal(movimientosLudo(seguro, 1).length, 4);
  const lejos = mesa(2, { fichas: [[34, CASA, CASA, CASA], [2, CASA, CASA, CASA]], turno: 1, fase: "mover", dado: 6 });
  assert.equal(L.aplicar(lejos, 1, { f: 0, n: 6 }, dado(1)).fichas[0][0], 34);
});

test("ludo: a la meta con el número justo, y gana quien las lleva todas", () => {
  const e = mesa(2, { fichas: [[META_LUDO, META_LUDO, META_LUDO, 53], [CASA, CASA, CASA, CASA]], fase: "mover", dado: 4 });
  assert.equal(movimientosLudo(e, 0).length, 0);
  const f = L.aplicar({ ...e, dado: 3 }, 0, { f: 3, n: 3 }, dado(1));
  assert.deepEqual(L.terminado(f)?.ganadores, [0]);
});

test("ludo: tres seises seguidos pierden el turno", () => {
  let e = mesa(2, { fichas: [[3, CASA, CASA, CASA], [CASA, CASA, CASA, CASA]] });
  for (let i = 0; i < 2; i++) e = L.aplicar(L.aplicar(e, 0, { t: "tirar" }, dado(6)), 0, { f: 0, n: 6 }, dado(1));
  e = L.aplicar(e, 0, { t: "tirar" }, dado(6));
  assert.deepEqual([e.turno, e.fase, e.fichas[0][0]], [1, "tirar", 15]);
});

test("ludo: las partidas de la computadora terminan, con jugadas válidas y sin salirse del tablero", () => {
  let gana = 0;
  for (let s = 1; s <= 40; s++) {
    const azar = azarConSemilla(s * 977), n = 2 + (s % 3);
    let e = L.estadoInicial(sillas(n), azar, { fichas: s % 2 ? "4" : "2" });
    for (let k = 0; !L.terminado(e); k++) {
      assert.ok(k < 5000);
      const a = L.turnoDe(e)!, j = L.jugadaDeBot(e, a, a === 0 ? "dificil" : "facil", azar);
      assert.ok(jugadaValida(L, e, a, j));
      e = L.aplicar(e, a, j, azar);
      for (const l of e.fichas) for (const p of l) assert.ok(p >= CASA && p <= META_LUDO);
      // en una casilla que no es segura nunca quedan dos colores
      const casillas = new Map<number, number>();
      e.fichas.forEach((l, b) => l.forEach((p) => {
        const c = casillaLudo(e.colores[b], p);
        if (c === null || (LUDO.seguras as readonly number[]).includes(c)) return;
        assert.ok(!casillas.has(c) || casillas.get(c) === b);
        casillas.set(c, b);
      }));
    }
    if (n === 2 && L.terminado(e)!.ganadores[0] === 0) gana++;
  }
  assert.ok(gana >= 7, `el difícil ganó ${gana} de 13`);
});
