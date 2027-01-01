import { test } from "node:test";
import assert from "node:assert/strict";
import { renglonesDe } from "@shared/cabina-guion";
import { bloqueEn, notaEnMedio, segundosDe, segundosQueFaltan, vecino, velocidadEn, type Bloque } from "./telepronter-paso";

const texto = `SALUDO\n${"palabra ".repeat(26).trim()}\n(Pon música)\nAmén hermanos\n\nChao`;
const renglones = renglonesDe({ texto, marcas: [] });
const bloques = (letra: number, paso = 130): Bloque[] => {
  let y = 0;
  return renglones.map((r) => {
    const alto = letra * (r.n === 1 ? 7 : 1), b = { n: r.n, y, alto, segundos: segundosDe(r, texto, paso), nota: r.clase === "nota" };
    y += alto;
    return b;
  });
};

test("cada renglón dura lo que se tarda en decirlo, con letra grande o chica", () => {
  for (const letra of [30, 80]) {
    const b = bloques(letra), largo = b[1];
    assert.equal(Math.round(largo.alto / velocidadEn(b, largo.y + 1)), 12, "26 palabras a 130 por minuto");
  }
  assert.ok(velocidadEn(bloques(40, 180), 45) > velocidadEn(bloques(40, 100), 45));
  assert.ok(segundosDe(renglones[5], texto, 130) >= 0.6, "un renglón de una palabra no pasa volando");
});

test("se detiene al llegar a una nota y no se queda pegado en ella", () => {
  const b = bloques(40), nota = b[2];
  assert.equal(notaEnMedio(b, nota.y - 3, nota.y + 1, null)?.n, 2);
  assert.equal(notaEnMedio(b, nota.y - 3, nota.y + 1, 2), undefined);
  assert.equal(notaEnMedio(b, nota.y - 30, nota.y - 3, null), undefined);
});

test("lo que falta baja al avanzar y llega a cero", () => {
  const b = bloques(40), fin = b.at(-1)!;
  const total = segundosQueFaltan(b, 0);
  assert.ok(total > segundosQueFaltan(b, 200) && segundosQueFaltan(b, 200) > 0);
  assert.equal(segundosQueFaltan(b, fin.y + fin.alto), 0);
  assert.equal(segundosQueFaltan([], 10), 0);
});

test("el pedal salta de renglón en renglón, sin parar en los huecos", () => {
  const b = bloques(40), leidos = (n: number) => renglones[n].clase !== "vacio";
  assert.equal(bloqueEn(b, b[3].y), 3);
  assert.equal(vecino(b, b[3].y, 1, leidos)?.n, 5);
  assert.equal(vecino(b, b[5].y, -1, leidos)?.n, 3);
  assert.equal(vecino(b, b[1].y + 100, -1, leidos)?.n, 1);
  assert.equal(vecino(b, b[5].y, 1, leidos), undefined);
});
