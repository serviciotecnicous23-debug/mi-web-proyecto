// Lo que se manda antes de cerrar la sesión: npx tsx --test client/src/lib/antes-de-salir.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { antesDeSalir, mandarAntesDeSalir } from "./antes-de-salir";

test("al salir se manda lo que falta y se espera a que llegue; si no llega, no se frena la salida", async () => {
  const llego: string[] = [];
  const quitar = antesDeSalir(async () => {
    await new Promise((r) => setTimeout(r, 30));
    llego.push("el tiempo");
  });
  antesDeSalir(() => Promise.reject(new Error("sin señal")));
  await mandarAntesDeSalir();
  assert.deepEqual(llego, ["el tiempo"]);
  quitar();
  await mandarAntesDeSalir();
  assert.deepEqual(llego, ["el tiempo"]);
  antesDeSalir(() => new Promise(() => {})); // uno que nunca contesta
  const antes = Date.now();
  await mandarAntesDeSalir();
  assert.ok(Date.now() - antes < 1500);
});
