/** Los juegos de acción (shared/arcade): sus motores, y que una partida repetida con su cinta salga igual. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { azarConSemilla, type NivelBot } from "./mesa";
import { Grabadora, coseno, lee, leeDeAccion, partidaDe, rejuegaDeAccion, seno, type Inicio } from "./arcade/base";
import { JERICO, MUROS, PIEDRAS, TAB, quedan, type EstadoJerico } from "./arcade/jerico";

test("el seno y el coseno propios valen lo mismo que los de verdad", () => {
  for (let x = -20; x < 20; x += 0.037) {
    assert.ok(Math.abs(seno(x) - Math.sin(x)) < 1e-6, `seno ${x}`);
    assert.ok(Math.abs(coseno(x) - Math.cos(x)) < 1e-6, `coseno ${x}`);
  }
});

test("la cinta guarda la mano cuadro por cuadro, y una cinta rota no se lee", () => {
  const az = azarConSemilla(7), m = Array.from({ length: 4000 }, (_, i) => (i % 9 < 5 ? 640 : Math.floor(az() * 1300)));
  const g = new Grabadora();
  m.forEach((x) => g.anota(x));
  const c = g.cinta(), v: number[] = [];
  assert.ok(lee(c, (x, n) => (v.push(...Array<number>(n).fill(x)), true)));
  assert.deepEqual(v, m);
  assert.equal(lee("ab¡", () => true), false);
  assert.equal(leeDeAccion({ nivel: "normal", semilla: 1, cinta: 3 }), null);
});

/** Juega como una persona: va hacia donde caerá la piedra, con algo de error, y grita cuando puede. */
export function juegaJerico(o: Inicio, error: number, minutos = 25): { e: EstadoJerico; cinta: string } {
  const e = JERICO.empezar(o), g = new Grabadora(), az = azarConSemilla(o.semilla + 99);
  let va = 0, fallo = 0;
  while (e.fin === null && e.n < minutos * 3600) {
    const b = e.bolas.reduce((s, x) => (x.vz > 0 && (!s || x.z > s.z) ? x : s), null as null | EstadoJerico["bolas"][number]);
    if (e.n % 20 === 0) fallo = (az() * 2 - 1) * error;
    let x = 0;
    if (b) {
      x = b.x + (b.vx / b.vz) * (TAB.pala - b.z);
      for (let k = 0; k < 4 && Math.abs(x) > TAB.ancho; k++) x = (x > 0 ? 2 : -2) * TAB.ancho - x;
    } else if (e.regalos.length) x = e.regalos[0].x;
    va += Math.max(-0.22, Math.min(0.22, x + fallo - va));
    const m = Math.round((Math.max(-5, Math.min(5, va)) + 5) * 64) * 2 + (e.n % 30 === 0 ? 1 : 0);
    g.anota(m);
    JERICO.cuadro(e, m);
    e.sucesos.length = 0;
  }
  return { e, cinta: g.cinta() };
}

test("Jericó: cada muro se puede derribar, y la partida repetida da lo mismo", () => {
  assert.equal(MUROS.length, 7);
  for (const [i, muro] of MUROS.entries()) {
    assert.equal([...muro].filter((x) => x === "R").length, 1, `una casa de Rahab en el muro ${i + 1}`);
    for (const f of muro.split("|")) {
      assert.ok(f[0] === "~" ? f.length === 8 : f.length === 8, `${i + 1}: ${f}`);
      for (const t of f.replace("~", "")) assert.ok(t === "." || t in PIEDRAS, t);
    }
    const o: Inicio = { semilla: 40 + i, nivel: "facil", opciones: { muro: String(i + 1) } };
    const { e, cinta } = juegaJerico(o, 0.5);
    assert.equal(e.fin, 1, `el muro ${i + 1} cae`);
    assert.equal(quedan(e), 0);
    const r = rejuegaDeAccion("jerico", partidaDe(o, cinta))!;
    assert.deepEqual(r.h, JERICO.hechos(e));
    assert.equal(r.h.gano, 1);
    // sin el final, la partida no cuenta
    assert.equal(rejuegaDeAccion("jerico", partidaDe(o, cinta.slice(0, 60))), null);
  }
});
