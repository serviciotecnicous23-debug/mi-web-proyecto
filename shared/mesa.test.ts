// El marco de los juegos de mesa (shared/mesa.ts) y su juego de ejemplo, el tres en raya: las jugadas válidas, quién
// juega, cómo termina, que la computadora en «difícil» no pierda y que el azar con semilla sea repetible.
import { test } from "node:test";
import assert from "node:assert/strict";
import { SIN_TIEMPO, azarConSemilla, jugadaValida, mismaJugada, nombreDeBot, opcionReloj, opcionesDeSala, opcionesElegidas, quienesJuegan, relojElegido, type AsientoMesa } from "./mesa";
import { MESAS, ORDEN_MESAS, esMesa } from "./mesa/index";
import { TRES_EN_RAYA, lineaGanadora, type EstadoTres } from "./mesa/tres-en-raya";

const asientos: AsientoMesa[] = [
  { n: 0, nombre: "Ana", bot: null },
  { n: 1, nombre: nombreDeBot(0), bot: "dificil" },
];

test("el azar con semilla es repetible y queda entre 0 y 1", () => {
  const a = azarConSemilla(42);
  const b = azarConSemilla(42);
  const xs = Array.from({ length: 50 }, () => a());
  assert.deepEqual(xs, Array.from({ length: 50 }, () => b()));
  assert.ok(xs.every((x) => x >= 0 && x < 1));
  assert.notDeepEqual(xs, Array.from({ length: 50 }, azarConSemilla(43)));
});

test("los compañeros de la computadora siempre llevan 🤖", () => {
  for (let i = -3; i < 30; i++) assert.match(nombreDeBot(i), / 🤖$/);
});

test("el registro de juegos de mesa", () => {
  assert.ok(esMesa("tres-en-raya"));
  assert.ok(!esMesa("monopoly"));
  assert.ok(ORDEN_MESAS.every((id) => MESAS[id].id === id));
  for (const id of ORDEN_MESAS) {
    const j = MESAS[id];
    assert.ok(j.min >= 1 && j.max >= j.min, id);
    assert.ok(j.relojMs >= 5_000, id);
    assert.ok(j.verso.text && j.verso.ref, id);
  }
});

test("en una sala se elige el tiempo de cada jugada: el del juego, uno más largo o ninguno", () => {
  for (const id of ORDEN_MESAS) {
    const j = MESAS[id], op = opcionReloj(j), sala = opcionesDeSala(j);
    assert.equal(relojElegido(j, {}), j.relojMs, id);
    assert.equal(new Set(sala.map((o) => o.id)).size, sala.length, `${id}: dos opciones con el mismo nombre`);
    assert.deepEqual(sala.slice(op ? 1 : 0), j.opciones ?? [], `${id}: lo propio del juego va después`);
    if (j.relojPropio) {
      assert.equal(op, null, id);
      assert.equal(relojElegido(j, { reloj: SIN_TIEMPO }), j.relojMs, id);
      continue;
    }
    assert.deepEqual(op!.valores.map((v) => v.id), [op!.inicial, op!.valores[1].id, SIN_TIEMPO], id);
    assert.ok(Number(op!.valores[1].id) * 1000 > j.relojMs, id);
    for (const v of op!.valores) assert.equal(relojElegido(j, { reloj: v.id }), v.id === SIN_TIEMPO ? null : Number(v.id) * 1000, id);
    for (const malo of ["7", "", null, 60, {}]) assert.equal(relojElegido(j, { reloj: malo }), j.relojMs, id);
    assert.equal(opcionesElegidas({ opciones: sala }, { reloj: SIN_TIEMPO }).reloj, SIN_TIEMPO);
  }
  // (pedido de Luis, 1-ene-2027)
  assert.equal(MESAS.ajedrez.relojMs, 90_000);
  assert.deepEqual(opcionReloj(MESAS.ajedrez)!.valores.map((v) => v.nombre), ["1 minuto y medio", "3 minutos", "Sin tiempo"]);
});

test("cuando se acaba el tiempo siempre hay una jugada para hacer sola", () => {
  for (const id of ORDEN_MESAS) {
    const j = MESAS[id];
    if (j.relojPropio) continue;
    const azar = azarConSemilla(4), sillas = Array.from({ length: Math.max(2, j.min) }, (_, n) => ({ n, nombre: `J${n}`, bot: null }));
    let e = j.estadoInicial(sillas, azar, opcionesElegidas(j, {}), 0);
    for (let k = 0; k < 120 && !j.terminado(e); k++) {
      const a = quienesJuegan(j, e)[0], x = j.jugadaPorTiempo ? j.jugadaPorTiempo(e, a, azar) : j.jugadasValidas(e, a)[0];
      assert.ok(x !== undefined && jugadaValida(j, e, a, x), `${id}, jugada ${k}: ${JSON.stringify(x)}`);
      e = j.aplicar(e, a, x, azar, 0);
    }
  }
});

test("tres en raya: turnos, jugadas válidas y la línea que gana", () => {
  const azar = azarConSemilla(1);
  let e: EstadoTres = TRES_EN_RAYA.estadoInicial(asientos, azar);
  assert.deepEqual(quienesJuegan(TRES_EN_RAYA, e), [0]);
  assert.equal(TRES_EN_RAYA.jugadasValidas(e, 1).length, 0, "no le toca al otro");
  assert.ok(jugadaValida(TRES_EN_RAYA, e, 0, 4));
  for (const [asiento, celda] of [[0, 0], [1, 3], [0, 1], [1, 4]] as const) e = TRES_EN_RAYA.aplicar(e, asiento, celda, azar);
  assert.ok(!jugadaValida(TRES_EN_RAYA, e, 0, 0), "la celda ya está ocupada");
  assert.equal(TRES_EN_RAYA.terminado(e), null);
  e = TRES_EN_RAYA.aplicar(e, 0, 2, azar);
  const r = TRES_EN_RAYA.terminado(e);
  assert.ok(r);
  assert.deepEqual(r!.ganadores, [0]);
  assert.deepEqual(lineaGanadora(e.tablero), [0, 1, 2]);
  assert.deepEqual(quienesJuegan(TRES_EN_RAYA, e), []);
  assert.deepEqual(TRES_EN_RAYA.vistaPara(e, null).linea, [0, 1, 2]);
});

test("tres en raya: empate con el tablero lleno", () => {
  const azar = azarConSemilla(2);
  let e = TRES_EN_RAYA.estadoInicial(asientos, azar);
  // X O X / X O O / O X X → sin línea
  for (const [a, c] of [[0, 0], [1, 1], [0, 2], [1, 4], [0, 3], [1, 5], [0, 7], [1, 6], [0, 8]] as const) e = TRES_EN_RAYA.aplicar(e, a, c, azar);
  const r = TRES_EN_RAYA.terminado(e);
  assert.ok(r && r.ganadores.length === 0 && /Empate/.test(r.titulo), JSON.stringify(r));
});

test("tres en raya: la computadora en «difícil» nunca pierde (contra jugadas al azar, 200 partidas)", () => {
  for (let partida = 0; partida < 200; partida++) {
    const azar = azarConSemilla(1000 + partida);
    let e = TRES_EN_RAYA.estadoInicial(asientos, azar);
    while (!TRES_EN_RAYA.terminado(e)) {
      const t = TRES_EN_RAYA.turnoDe(e)!;
      const ls = TRES_EN_RAYA.jugadasValidas(e, t);
      const j = t === 1 ? TRES_EN_RAYA.jugadaDeBot(e, 1, "dificil", azar) : ls[Math.floor(azar() * ls.length)];
      assert.ok(ls.some((x) => mismaJugada(x, j)), "la computadora juega solo jugadas válidas");
      e = TRES_EN_RAYA.aplicar(e, t, j, azar);
    }
    assert.ok(!TRES_EN_RAYA.terminado(e)!.ganadores.includes(0), `perdió la computadora en la partida ${partida}`);
  }
});

test("tres en raya: en «fácil» la computadora se equivoca a veces", () => {
  let gana0 = 0;
  for (let partida = 0; partida < 200; partida++) {
    const azar = azarConSemilla(5000 + partida);
    let e = TRES_EN_RAYA.estadoInicial(asientos, azar);
    while (!TRES_EN_RAYA.terminado(e)) {
      const t = TRES_EN_RAYA.turnoDe(e)!;
      const j = TRES_EN_RAYA.jugadaDeBot(e, t, t === 0 ? "dificil" : "facil", azar);
      e = TRES_EN_RAYA.aplicar(e, t, j, azar);
    }
    if (TRES_EN_RAYA.terminado(e)!.ganadores.includes(0)) gana0++;
  }
  assert.ok(gana0 > 40, `el difícil le ganó al fácil solo ${gana0} de 200`);
});
