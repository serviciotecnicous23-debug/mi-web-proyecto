// npx tsx --test shared/practicas-nivel.test.ts
// El nivel de fuego del alumno (6-dic): de los puntos de sus aciertos sale el nivel, su nombre y lo que le falta.
import { test } from "node:test";
import assert from "node:assert/strict";
import { NIVELES_FUEGO, nivelDe, puntosDeIntento } from "./practicas";

test("los diez niveles suben siempre y empiezan en cero", () => {
  assert.equal(NIVELES_FUEGO.length, 10);
  assert.equal(NIVELES_FUEGO[0].desde, 0);
  for (let k = 1; k < NIVELES_FUEGO.length; k++) assert.ok(NIVELES_FUEGO[k].desde > NIVELES_FUEGO[k - 1].desde, NIVELES_FUEGO[k].nombre);
  assert.equal(new Set(NIVELES_FUEGO.map((x) => x.nombre)).size, 10);
});

test("sin puntos es Chispa, al principio de la barra", () => {
  assert.deepEqual(nivelDe(0), { n: 1, nombre: "Chispa", desde: 0, hasta: 150, pct: 0 });
});

test("el nivel cambia justo en su número, no antes", () => {
  assert.equal(nivelDe(149).n, 1);
  assert.equal(nivelDe(150).n, 2);
  assert.equal(nivelDe(150).nombre, "Brasa");
  assert.equal(nivelDe(449).nombre, "Brasa");
  assert.equal(nivelDe(450).nombre, "Llama");
});

test("lo que lleva del nivel va de 0 a 1", () => {
  const b = nivelDe(300); // Brasa: de 150 a 450
  assert.equal(b.desde, 150);
  assert.equal(b.hasta, 450);
  assert.equal(b.pct, 0.5);
});

test("el último nivel no tiene siguiente y su barra está llena", () => {
  const f = nivelDe(13000);
  assert.equal(f.n, 10);
  assert.equal(f.nombre, "Fuego avivado");
  assert.equal(f.hasta, null);
  assert.equal(f.pct, 1);
  assert.equal(nivelDe(1_000_000).n, 10);
});

test("puntos raros (negativos, con decimales o que no son número) no rompen nada", () => {
  assert.equal(nivelDe(-40).n, 1);
  assert.equal(nivelDe(-40).pct, 0);
  assert.equal(nivelDe(150.9).n, 2);
  assert.equal(nivelDe(149.9).n, 1);
  assert.equal(nivelDe(Number.NaN).n, 1);
  assert.equal(nivelDe(Number.POSITIVE_INFINITY).n, 1);
});

test("los puntos de un intento: 10 por cada paso bien y lo proporcional en los pasos a medias", () => {
  assert.equal(puntosDeIntento([]), 0);
  assert.equal(puntosDeIntento([{ puntajes: [1] }, { puntajes: [1, 0, 0.5] }, { puntajes: [] }]), 10 + 10 + 0 + 5);
  // (una actividad sin pasos todavía no suma)
  assert.equal(puntosDeIntento([{ puntajes: null }, {}]), 0);
  // (se redondea cada paso, como en el reproductor)
  assert.equal(puntosDeIntento([{ puntajes: [0.66, 0.34] }]), 7 + 3);
});
