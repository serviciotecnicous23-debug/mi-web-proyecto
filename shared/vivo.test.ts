/** «Todos a la vez»: los nombres, lo que se elige, el tablero igual para todos y que el servidor cuenta bien lo que mandó cada uno. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ACCION } from "./arcade/todos";
import { Grabadora, partidaDe, type Estado } from "./arcade/base";
import { MENTE } from "./mente/todos";
import { empieza, juega, partidaDeMente } from "./mente/base";
import { CAMINOS } from "./mesa/caminos";
import { VIVO, VIVOS, esVivo, portadaDeVivo } from "./vivo";
import { extrasDeVivo, inicioVivo, opcionesVivo, repiteVivo } from "./vivo-reglas";

test("están todos los juegos de mente y de acción, con su nombre, su camino y su portada", () => {
  assert.deepEqual(Object.keys(VIVOS).sort(), [...Object.keys(MENTE), ...Object.keys(ACCION)].sort());
  const nombres = Object.fromEntries(["mente", "accion"].flatMap((c) => [...readFileSync(new URL(`../client/src/games/${c}/juegos.ts`, import.meta.url), "utf8").matchAll(/\n {2}([a-z]+): \{\r?\n {4}id: "[^"]+",\r?\n {4}nombre: "([^"]+)"/g)].map((m) => [m[1], m[2]])));
  for (const [id, d] of Object.entries(VIVOS)) {
    assert.equal(d.nombre, nombres[id], id);
    assert.ok(CAMINOS[id], id);
    assert.ok(readFileSync(new URL(`../client/public/arte-juegos/v1/${portadaDeVivo(id)}.webp`, import.meta.url)).length > 5000, id);
  }
  assert.ok(esVivo("sopa") && !esVivo("ajedrez") && !esVivo("toString"));
});

test("lo elegido queda completo y solo con lo que existe", () => {
  for (const id of Object.keys(VIVOS)) {
    const o = opcionesVivo(id, { nivel: "imposible", min: "90", modo: "x", himno: "nada", otra: "1" });
    assert.equal(o.nivel, "normal");
    assert.equal(o.min, String(VIVOS[id].minutos));
    assert.deepEqual(Object.keys(o).sort(), ["min", "nivel", ...extrasDeVivo(id).map((x) => x.id)].sort());
    assert.deepEqual(opcionesVivo(id, o), o);
  }
  assert.equal(opcionesVivo("sopa", { nivel: "dificil", min: "3", modo: "pistas" }).modo, "pistas");
  assert.equal(opcionesVivo("salterio", {}).himno, "cualquiera");
});

test("la misma semilla es el mismo tablero, en cualquier lengua del mismo juego", () => {
  for (const id of Object.keys(VIVOS)) {
    const a = inicioVivo(id, {}, 987654), b = inicioVivo(id, {}, 987654);
    assert.deepEqual(a, b);
    assert.ok(!("min" in a.opciones) && !("nivel" in a.opciones), id);
    if (VIVOS[id].clase === "mente") {
      const es = { ...a, opciones: { ...a.opciones, l: "es" } };
      assert.equal(JSON.stringify(empieza(MENTE[id], es)), JSON.stringify(empieza(MENTE[id], es)), id);
    } else assert.equal(ACCION[id].empezar(a).fin, null);
  }
});

test("una carrera de mente a medias cuenta lo que llevaba", () => {
  const inicio = inicioVivo("trigo", {}, 42), suyo = { ...inicio, opciones: { ...inicio.opciones, l: "es" } };
  const e = empieza(MENTE.trigo, suyo) as any, jugadas: [unknown, number][] = [];
  for (let t = 2000; t < 14000; t += 2000) for (const j of [{ l: (t / 2000) % 2 }, { s: 1 }]) if (juega(MENTE.trigo, e, j as never, t + jugadas.length)) { jugadas.push([j, t + jugadas.length]); break; }
  assert.ok(jugadas.length > 3 && e.fin === null && e.puntos > 0, `${jugadas.length} jugadas, ${e.puntos} puntos`);
  const r = repiteVivo("trigo", inicio, partidaDeMente(suyo, jugadas), 60_000)!;
  assert.ok(r);
  assert.equal(r.puntos, Math.max(0, Math.round(e.puntos)));
  assert.equal(r.fin, e.fin);
  assert.equal(r.h.marca, r.puntos);
  // sin jugadas también vale: cero puntos
  assert.deepEqual([repiteVivo("trigo", inicio, partidaDeMente(suyo, []), 1000)!.puntos, repiteVivo("trigo", inicio, partidaDeMente(suyo, []), 1000)!.fin], [0, null]);
});

test("una carrera de acción cortada a la mitad cuenta los mismos puntos que se vieron", () => {
  for (const id of Object.keys(ACCION)) {
    const inicio = inicioVivo(id, {}, 1234), e: Estado = ACCION[id].empezar(inicio), g = new Grabadora();
    for (let k = 0; k < 60 * 40 && e.fin === null; k++) {
      const m = Math.floor(k / 25) % 3 ? 100 + ((k * 7) % 90) : 0;
      g.anota(m);
      ACCION[id].cuadro(e, m);
      e.sucesos.length = 0;
    }
    const p = partidaDe(inicio, g.cinta()), r = repiteVivo(id, inicio, p, 41_000)!;
    assert.ok(r, id);
    assert.equal(r.puntos, Math.max(0, Math.round(e.puntos)), id);
    assert.equal(r.fin, e.fin, id);
    // en diez segundos no se juegan cuarenta
    if (e.n > 60 * 20) assert.equal(repiteVivo(id, inicio, p, 10_000), null, id);
    assert.equal(r.h.marca, r.puntos, id);
  }
});

test("no vale el tablero de otra carrera, ni otro nivel, ni opciones de más", () => {
  const inicio = inicioVivo("sopa", {}, 7), p = (o: object) => ({ nivel: inicio.nivel, semilla: 7, sillas: 2, opciones: { ...inicio.opciones, l: "es" }, jugadas: [], ...o });
  assert.ok(repiteVivo("sopa", inicio, p({}), 1000));
  assert.ok(repiteVivo("sopa", inicio, p({ opciones: { ...inicio.opciones, l: "pt" } }), 1000), "cada quien en su lengua");
  assert.equal(repiteVivo("sopa", inicio, p({ semilla: 8 }), 1000), null);
  assert.equal(repiteVivo("sopa", inicio, p({ nivel: "facil" }), 1000), null);
  assert.equal(repiteVivo("sopa", inicio, p({ opciones: { ...inicio.opciones, l: "es", dia: "2026-12-31" } }), 1000), null);
  assert.equal(repiteVivo("sopa", inicio, p({ cinta: "AA" }), 1000), null);
  assert.equal(repiteVivo("sopa", inicio, null, 1000), null);
  assert.equal(repiteVivo("ajedrez", inicio, p({}), 1000), null);
  assert.ok(VIVO.prepararMs > 3000);
});
