// Los marcos de la foto (./marcos.ts): que cada marco del catálogo tenga su dibujo y que ningún adorno forme una cruz.
import { test } from "node:test";
import assert from "node:assert/strict";
import { PRENDAS_3D } from "@shared/academia-personaje";
import { DIBUJO_MARCO, anguloRayo, arcoMarco, hojasOlivo, puntoMarco } from "./marcos";

test("cada marco que se gana tiene su dibujo, y no hay dibujos de más", () => {
  const ganables = PRENDAS_3D.filter((p) => p.ranura === "marco" && p.req).map((p) => p.id);
  assert.deepEqual([...ganables].sort(), Object.keys(DIBUJO_MARCO).sort());
  for (const [id, d] of Object.entries(DIBUJO_MARCO)) {
    assert.ok(d.aro.length >= 2, id);
    assert.ok(d.grosor >= 4 && d.grosor <= 12, `${id}: el aro no deja ver la cara`);
    if (d.adorno === "gema") assert.ok(d.gema, id);
    if (d.adorno !== "nada" && d.adorno !== "vetas" && d.adorno !== "gema") assert.ok((d.cuantos ?? 0) > 0, id);
  }
});

test("nada que parezca una cruz: estrellas y llamas en número impar, rayos fuera de los ejes y hojas a los dos lados", () => {
  for (const [id, d] of Object.entries(DIBUJO_MARCO)) {
    const n = d.cuantos ?? 0;
    if (d.adorno === "estrellas" || d.adorno === "llamas") assert.equal(n % 2, 1, `${id}: ${n} adornos`);
    if (d.adorno === "rayos") {
      assert.ok(n >= 16, `${id}: pocos rayos`);
      for (let k = 0; k < n; k++) {
        const g = anguloRayo(k, n) % 90;
        assert.ok(g > 2 && g < 88, `${id}: el rayo ${k} cae sobre un eje`);
      }
    }
    if (d.adorno === "olivo") {
      const hojas = hojasOlivo(n);
      assert.equal(hojas.length, 2 * n);
      // las dos ramas son iguales, una a cada lado, y no se cierran arriba
      for (let k = 0; k < n; k++) assert.ok(Math.abs(hojas[k].x - 50 + (hojas[n + k].x - 50)) < 0.01 && Math.abs(hojas[k].y - hojas[n + k].y) < 0.01);
      assert.ok(hojas.every((h) => h.y > 12), "la corona queda abierta arriba");
    }
  }
});

test("los puntos y arcos del círculo", () => {
  const [x, y] = puntoMarco(50, 0);
  assert.ok(Math.abs(x - 50) < 1e-9 && Math.abs(y) < 1e-9);
  const [x2, y2] = puntoMarco(50, 90);
  assert.ok(Math.abs(x2 - 100) < 1e-9 && Math.abs(y2 - 50) < 1e-9);
  assert.match(arcoMarco(40, 212, 302), /^M[\d.]+ [\d.]+A40 40 0 0 1 [\d.]+ [\d.]+$/);
  assert.match(arcoMarco(50, 172, 50), / 0 1 1 /, "más de media vuelta usa el arco grande");
});
