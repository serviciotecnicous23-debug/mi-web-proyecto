// El tutor virtual (shared/academia-tutor.ts): sus puntos con el tope del día, lo poco que sube la nota de prácticas,
// Bernabé bien vestido con piezas que existen y los textos del tutor (enteros, sin género y para todas las piezas).
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ASPECTO_BERNABE, BERNABE, CONSEJO_PIEZA, DICHOS_TUTOR, INTRO_FICHA, TUTOR, bonoTutor, conBonoTutor, conTopeDelDia, corregida, introDeFicha, puntosDeRepaso, puntosNuevos,
} from "./academia-tutor";
import { normalizarAspecto } from "./academia-personaje";
import { PIEZAS } from "./practicas";

test("cada actividad del repaso vale 5 corregida, 2 a medias y nada si sigue mal", () => {
  assert.equal(puntosDeRepaso(1), TUTOR.bien);
  assert.equal(puntosDeRepaso(0.8), TUTOR.bien, "con 80 ya está corregida");
  assert.equal(puntosDeRepaso(0.79), TUTOR.medio);
  assert.equal(puntosDeRepaso(0.5), TUTOR.medio);
  assert.equal(puntosDeRepaso(0.49), 0);
  assert.equal(puntosDeRepaso(0), 0);
  assert.equal(corregida(0.8), true);
  assert.equal(corregida(0.7999), false);
  assert.equal(corregida(null), false);
});

test("con la ayuda del tutor vale como mucho lo de a medias", () => {
  assert.equal(puntosDeRepaso(1, true), TUTOR.medio);
  assert.equal(puntosDeRepaso(0.6, true), TUTOR.medio);
  assert.equal(puntosDeRepaso(0.2, true), 0);
});

test("un error da como mucho sus 5 puntos, aunque se repase varias veces", () => {
  assert.equal(puntosNuevos(TUTOR.medio, 0), 2);
  assert.equal(puntosNuevos(TUTOR.medio, 2), 0, "a medias otra vez no da de nuevo");
  assert.equal(puntosNuevos(TUTOR.bien, 2), 3, "corregido después de a medias: lo que faltaba");
  assert.equal(puntosNuevos(TUTOR.bien, 5), 0);
  assert.equal(puntosNuevos(0, 0), 0);
});

test("el tope del día se reparte en orden y nunca se pasa", () => {
  assert.deepEqual(conTopeDelDia([5, 5, 5], 0), [5, 5, 5]);
  assert.deepEqual(conTopeDelDia([5, 5, 5], 22), [5, 3, 0]);
  assert.deepEqual(conTopeDelDia([5, 2], TUTOR.topeDia), [0, 0], "con el tope lleno ya no da");
  assert.deepEqual(conTopeDelDia([5, 5], 40), [0, 0]);
  assert.deepEqual(conTopeDelDia([], 0), []);
  // (todo un día de repasos: 6 por repaso, 5 cada uno; nunca más de 30)
  let hoy = 0;
  for (let k = 0; k < 5; k++) hoy += conTopeDelDia([5, 5, 5, 5, 5, 5], hoy).reduce((s, p) => s + p, 0);
  assert.equal(hoy, TUTOR.topeDia);
});

test("la nota de prácticas sube 1 por lección corregida con el tutor, hasta 3, y nunca pasa de 100", () => {
  assert.equal(bonoTutor(0), 0);
  assert.equal(bonoTutor(1), 1);
  assert.equal(bonoTutor(2), 2);
  assert.equal(bonoTutor(3), 3);
  assert.equal(bonoTutor(12), TUTOR.bonoMax);
  assert.equal(conBonoTutor(70, 3), 73);
  assert.equal(conBonoTutor(99, 3), 100);
  assert.equal(conBonoTutor(100, 2), 100);
  assert.equal(conBonoTutor(64, 0), 64, "sin el tutor queda igual");
  // (es poco: con el peso de las prácticas, 25 a 30 de 100, mueve la nota de la materia menos de un punto)
  assert.ok((TUTOR.bonoMax * 30) / 100 < 1);
});

test("Bernabé lleva solo piezas que existen y su aspecto es válido", () => {
  const n = normalizarAspecto(ASPECTO_BERNABE);
  assert.deepEqual(n, ASPECTO_BERNABE, "normalizarAspecto no le cambia nada");
  assert.equal(ASPECTO_BERNABE.base, "h");
  assert.equal(ASPECTO_BERNABE.barba, true);
  assert.equal(BERNABE.ref, "Hechos 4:36");
});

test("hay un consejo para cada pieza y los textos del tutor son frases enteras", () => {
  for (const p of PIEZAS) assert.ok(CONSEJO_PIEZA[p]?.length > 20, `falta el consejo de ${p}`);
  const todas = [...Object.values(CONSEJO_PIEZA), ...Object.values(DICHOS_TUTOR).flat(), ...Object.values(INTRO_FICHA).flat()];
  for (const t of todas) {
    assert.match(t, /^[¡¿A-ZÁÉÍÓÚÑ]/, `empieza con mayúscula: ${t}`);
    assert.match(t, /[.!?]$/, `termina con su punto: ${t}`);
    // (sin adjetivos con género sobre quien estudia, para que valgan para todos)
    assert.doesNotMatch(t, /\b(listo|lista|cansado|cansada|preparado|preparada|solo tú|bienvenido|bienvenida)\b/i, t);
    // (las comillas « » quedan para citar la Biblia)
    assert.doesNotMatch(t, /[«»]/, t);
  }
});

test("lo que dice al mostrar cada error depende de cuántas veces se falló", () => {
  assert.notEqual(introDeFicha(1), introDeFicha(2));
  assert.notEqual(introDeFicha(2), introDeFicha(3));
  assert.equal(introDeFicha(3), introDeFicha(9));
  // (de una ficha a la siguiente cambia la frase, y nunca se sale de la lista)
  assert.notEqual(introDeFicha(1, 0), introDeFicha(1, 1));
  for (let k = 0; k < 7; k++) assert.ok(INTRO_FICHA.una.includes(introDeFicha(1, k) as (typeof INTRO_FICHA.una)[number]));
});
