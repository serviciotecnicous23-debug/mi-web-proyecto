/** La voz de las salas: solo pasan recados bien hechos, y de cada dos llama siempre el mismo. Correr: node --import tsx --test shared/voz.test.ts */
import assert from "node:assert/strict";
import { test } from "node:test";
import { SENAL_MAX, leeSenal, leeVoz, llamaYo } from "./voz";

const a = "abcdefgh12", b = "zyxwvuts98";

test("entrar a la voz: un número propio y uno de los tres modos", () => {
  assert.deepEqual(leeVoz({ id: a, modo: "habla" }), { id: a, modo: "habla" });
  for (const x of [{ id: "corto", modo: "habla" }, { id: a, modo: "gritar" }, { id: 5, modo: "mudo" }, {}, { id: `${a}<b>`, modo: "oye" }]) assert.equal(leeVoz(x as never), null);
});

test("los recados: de uno a otro, con su intento, y sin nada de más", () => {
  const sdp = "v=0\r\no=- 1 2 IN IP4 127.0.0.1\r\n";
  assert.deepEqual(leeSenal({ de: a, para: b, n: 1, t: "oferta", sdp, extra: "x" }), { de: a, para: b, n: 1, t: "oferta", sdp });
  assert.deepEqual(leeSenal({ de: a, para: b, n: 2, t: "otra", sdp: "no va" }), { de: a, para: b, n: 2, t: "otra" });
  for (const x of [null, "hola", { de: a, para: a, n: 1, t: "oferta", sdp }, { de: a, para: b, n: 1.5, t: "oferta", sdp }, { de: a, para: b, n: 100, t: "oferta", sdp }, { de: a, para: b, n: 1, t: "oferta" }, { de: a, para: b, n: 1, t: "oferta", sdp: "<script>" }, { de: a, para: b, n: 1, t: "respuesta", sdp: "v=0" + "x".repeat(SENAL_MAX) }])
    assert.equal(leeSenal(x), null);
});

test("de cada dos, llama uno solo", () => {
  assert.notEqual(llamaYo(a, b), llamaYo(b, a));
});
