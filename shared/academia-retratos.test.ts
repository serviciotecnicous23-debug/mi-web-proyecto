import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { aspectoInicial, normalizarAspecto } from "./academia-personaje";
import { conRetratoAlumno, retratoAlumno, RETRATOS_ALUMNO, type RasgosAlumno } from "./academia-retratos";

const inicial: RasgosAlumno = { base: "h", piel: 3, pelo: "raya", barba: false, colorPelo: 2, ojos: 0 };

test("cada elección sobrevive a la validación del servidor y dispone de figura y retrato WebP", () => {
  for (const r of RETRATOS_ALUMNO) {
    const a = conRetratoAlumno(aspectoInicial(r.base), r);
    const normalizado = normalizarAspecto(a, { rangos: {}, especiales: [], fuego: 1 });
    assert.equal(retratoAlumno(normalizado)?.id, r.id);
    for (const sufijo of ["", "-cara"]) {
      const archivo = new URL(`../client/public/personajes/alumno/v3/${r.id}${sufijo}.webp`, import.meta.url);
      assert.equal(readFileSync(archivo).toString("ascii", 8, 12), "WEBP", archivo.pathname);
    }
  }
});

test("si aún no hay personaje no se elige uno", () => {
  assert.equal(retratoAlumno(null), null);
  assert.equal(retratoAlumno(undefined), null);
});

test("cada ilustración se puede escoger y recuperar sin perder el resto del aspecto", () => {
  assert.equal(new Set(RETRATOS_ALUMNO.map((r) => r.id)).size, RETRATOS_ALUMNO.length);
  const otros = { auto: true, torso: "torso:camino", cabeza: "cabeza:birrete", pecho: ["pecho:medalla-camino"], gesto: "tranquilo" };
  const original = Object.freeze({ ...inicial, ...otros });
  for (const r of RETRATOS_ALUMNO) {
    const copia = conRetratoAlumno(original, r);
    const { base, piel, pelo, barba, colorPelo, ojos } = r;
    assert.deepEqual(copia, { ...otros, base, piel, pelo, barba, colorPelo, ojos, ilustracion: r.id });
    assert.equal(retratoAlumno(copia)?.id, r.id);
    assert.deepEqual(original, { ...inicial, ...otros });
  }
});

test("personalizar rasgos conserva la ilustración elegida, solo si existe y coincide la base", () => {
  const antes = { ...inicial, piel: 8, pelo: "rapado", colorPelo: 0, ojos: 1 };
  assert.equal(retratoAlumno(antes)?.id, "samuel");
  assert.equal(retratoAlumno({ ...antes, ilustracion: "mateo" })?.id, "mateo");
  assert.equal(retratoAlumno({ ...antes, ilustracion: "noemi" })?.id, "samuel");
  assert.equal(retratoAlumno({ ...antes, ilustracion: "ausente" })?.id, "samuel");
});

test("todas las combinaciones guardables conservan la base y quedan cerca del tono disponible", () => {
  let total = 0;
  for (const base of ["h", "m"] as const) {
    const disponibles = RETRATOS_ALUMNO.filter((r) => r.base === base);
    for (let piel = 0; piel < 10; piel++) {
      const diferenciaMin = Math.min(...disponibles.map((r) => Math.abs(r.piel - piel)));
      for (const pelo of base === "h" ? ["raya", "rapado"] : ["largo", "monos"]) {
        for (const barba of base === "h" ? [false, true] : [false]) {
          for (let colorPelo = 0; colorPelo < 10; colorPelo++) {
            for (let ojos = 0; ojos < 8; ojos++) {
              const aspecto = Object.freeze({ base, piel, pelo, barba, colorPelo, ojos });
              const r = retratoAlumno(aspecto);
              assert.ok(r);
              assert.equal(r.base, base);
              assert.ok(Math.abs(piel - r.piel) <= diferenciaMin + 1);
              const vestido = { ...aspecto, cabeza: "cabeza:capucha", hombros: "hombros:hombrera", auto: false };
              assert.equal(retratoAlumno(vestido)?.id, r.id);
              total++;
            }
          }
        }
      }
    }
  }
  assert.equal(total, 4800);
});

test("el pelo, la barba y el color ayudan a elegir cuando hay varias figuras cercanas", () => {
  const a = { ...inicial, piel: 4, colorPelo: 0 };
  assert.equal(retratoAlumno(a)?.id, "mateo");
  assert.equal(retratoAlumno({ ...a, barba: true })?.id, "elias");
  assert.equal(retratoAlumno({ ...a, barba: true, pelo: "rapado" })?.id, "andres");
  const b = { ...inicial, base: "m" as const, piel: 2, pelo: "monos" };
  assert.equal(retratoAlumno(b)?.id, "sara");
  assert.equal(retratoAlumno({ ...b, colorPelo: 9 })?.id, "ester");
});

test("sin ojos se usa café y un empate se resuelve por id", () => {
  const antiguo = { base: "h" as const, piel: 2, pelo: "raya", barba: false, colorPelo: 3 };
  assert.equal(retratoAlumno(antiguo)?.id, "mateo");
  assert.equal(retratoAlumno({ ...antiguo, ojos: 1 })?.id, "david");
});
