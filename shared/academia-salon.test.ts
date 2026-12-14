// El tiempo de estudio que se cuenta solo (13-dic): el servidor nunca suma más que el tiempo que pasó de verdad.
import { test } from "node:test";
import assert from "node:assert/strict";
import { ESTUDIO_AUTO, segundosAceptados } from "./academia-salon";

test("el primer envío vale hasta el tope por envío", () => {
  assert.equal(segundosAceptados(60, null), 60);
  assert.equal(segundosAceptados(500, null), ESTUDIO_AUTO.porEnvio);
});

test("nunca más que el tiempo que pasó desde el último envío (más el margen)", () => {
  assert.equal(segundosAceptados(60, 60_000), 60);
  // dos pestañas: la segunda manda un minuto apenas un segundo después de la primera
  assert.equal(segundosAceptados(60, 1_000), 1 + ESTUDIO_AUTO.margen);
  assert.equal(segundosAceptados(60, 0), ESTUDIO_AUTO.margen);
});

test("lo que no es un número o es negativo no suma", () => {
  assert.equal(segundosAceptados("hola", null), 0);
  assert.equal(segundosAceptados(-30, 60_000), 0);
  assert.equal(segundosAceptados(12.9, 60_000), 12);
});
