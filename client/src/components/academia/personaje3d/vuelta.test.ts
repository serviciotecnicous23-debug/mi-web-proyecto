// La vuelta del revelado: entera, suave y siempre de frente al terminar. Corre con: npx tsx --test <este archivo>
import { test } from "node:test";
import assert from "node:assert/strict";
import { empezarVuelta, seguirVuelta, type Vuelta } from "./vuelta";

/** Hace avanzar la vuelta de a pasos de 1/60 de segundo y devuelve los giros. */
function girar(v: Vuelta | null, seg: number, giro0: number): { giros: number[]; final: number; queda: Vuelta | null } {
  const giros: number[] = [];
  let giro = giro0;
  for (let i = 0; i < Math.round(seg * 60) && v; i++) {
    const r = seguirVuelta(v, 1 / 60);
    giro = r.giro;
    v = r.vuelta;
    giros.push(giro);
  }
  return { giros, final: giro, queda: v };
}

test("da una vuelta entera, suave, y termina de frente donde empezó", () => {
  const desde = 0.3;
  const { giros, final, queda } = girar(empezarVuelta(null, desde), 2, desde);
  assert.equal(queda, null, "la vuelta terminó");
  assert.equal(final, desde, "termina de frente");
  const max = Math.max(...giros);
  assert.ok(max > desde + Math.PI * 2 - 0.05, "llega a dar la vuelta entera");
  for (let i = 1; i < giros.length - 1; i++) assert.ok(giros[i] >= giros[i - 1], "nunca gira para atrás");
  // sale despacio: el primer paso es mucho más corto que uno del medio
  const medio = Math.floor(giros.length / 2);
  assert.ok(giros[0] - desde < (giros[medio] - giros[medio - 1]) / 10, "sale despacio");
});

test("si se pide otra vuelta a mitad de giro, igual termina de frente", () => {
  const desde = -1.2;
  let v: Vuelta | null = empezarVuelta(null, desde);
  const mitad = girar(v, 0.6, desde);
  assert.ok(mitad.queda && Math.abs(mitad.final - desde) > 1, "va a mitad de la vuelta");
  v = empezarVuelta(mitad.queda, mitad.final);
  const fin = girar(v, 2, mitad.final);
  assert.equal(fin.queda, null);
  assert.equal(fin.final, desde, "no queda de espaldas");
});

test("una vuelta sin duración termina en el acto", () => {
  const r = seguirVuelta(empezarVuelta(null, 2, 0), 1 / 60);
  assert.deepEqual(r, { giro: 2, vuelta: null });
});
