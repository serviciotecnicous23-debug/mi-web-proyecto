// La segunda oportunidad en el teléfono (segunda.tsx): qué se juega en cada vuelta, y que no pasa de las que manda el
// servidor. Que no mueve la nota ni los puntos se prueba en server/academia-practicas-formas.test.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import type { IntentoVista, ItemVista, ParaSegunda } from "@shared/practicas";
import { vueltaDe } from "./segunda";

const verdad = (afirmacion: string): ItemVista => ({ pieza: "verdad", formato: "verdad-o-error", consigna: "", afirmacion, paso: 0, pasos: 1 });
const frases = (...f: string[]): ItemVista => ({ pieza: "error", formato: "frases", consigna: "", frases: f });
const intento = {
  id: 1,
  items: [0, 1, 2, 3].map((n) => ({ n, pieza: "verdad", formato: "verdad-o-error", objetivo: "", leccion: null, vista: verdad(`de la práctica ${n}`), hecha: true, puntaje: 0 })),
} as unknown as IntentoVista;
const segunda: ParaSegunda[] = [1, 3].map((n) => ({ n, vueltas: [frases(`primera ${n}`), verdad(`segunda ${n}`)] }));

test("la primera vuelta trae lo fallado, con su lugar en la práctica y su forma nueva, sin contestar", () => {
  const v = vueltaDe(intento, segunda, 1)!;
  assert.equal(v.k, 1);
  assert.deepEqual(v.items.map((i) => [i.n, i.pieza, i.formato, i.hecha, i.puntaje]), [[1, "error", "frases", false, null], [3, "error", "frases", false, null]]);
  assert.deepEqual(v.items.map((i) => i.vista), segunda.map((s) => s.vueltas[0]));
});

test("la segunda trae solo lo que sigue mal, y no hay una tercera", () => {
  assert.deepEqual(vueltaDe(intento, segunda, 2, { 1: true, 3: false })!.items.map((i) => [i.n, i.formato]), [[3, "verdad-o-error"]]);
  assert.equal(vueltaDe(intento, segunda, 2, { 1: true, 3: true }), null, "todo corregido");
  assert.equal(vueltaDe(intento, segunda, 3, { 1: false, 3: false }), null, "el tope");
});

test("sin nada que repasar se va directo al resultado", () => {
  assert.equal(vueltaDe(intento, [], 1), null);
  assert.equal(vueltaDe(intento, undefined, 1), null, "la práctica final, el reto o un servidor de antes");
  assert.equal(vueltaDe(intento, [{ n: 9, vueltas: segunda[0].vueltas }], 1), null, "una actividad que este teléfono no tiene");
});
