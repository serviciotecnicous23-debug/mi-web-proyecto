/** La voz de las salas: solo pasan recados bien hechos, y de cada dos llama siempre el mismo. Correr: node --import tsx --test shared/voz.test.ts */
import assert from "node:assert/strict";
import { test } from "node:test";
import { SENAL_MAX, TROZO_MAX, empacaTrozo, leeSenal, leeTrozo, leeVoz, llamaYo } from "./voz";

const a = "abcdefgh12", b = "zyxwvuts98";

test("entrar a la voz: un número propio y uno de los tres modos", () => {
  assert.deepEqual(leeVoz({ id: a, modo: "habla" }), { id: a, modo: "habla" });
  // y si su teléfono sabe llevarla por la página
  assert.deepEqual(leeVoz({ id: a, modo: "oye", r: 2 }), { id: a, modo: "oye", r: 2 });
  for (const r of [0, 3, "1", true, null]) assert.deepEqual(leeVoz({ id: a, modo: "habla", r }), { id: a, modo: "habla" });
  for (const x of [{ id: "corto", modo: "habla" }, { id: a, modo: "gritar" }, { id: 5, modo: "mudo" }, {}, { id: `${a}<b>`, modo: "oye" }]) assert.equal(leeVoz(x as never), null);
});

test("los recados: de uno a otro, con su intento, y sin nada de más", () => {
  const sdp = "v=0\r\no=- 1 2 IN IP4 127.0.0.1\r\n";
  assert.deepEqual(leeSenal({ de: a, para: b, n: 1, t: "oferta", sdp, extra: "x" }), { de: a, para: b, n: 1, t: "oferta", sdp });
  assert.deepEqual(leeSenal({ de: a, para: b, n: 2, t: "otra", sdp: "no va" }), { de: a, para: b, n: 2, t: "otra" });
  for (const x of [null, "hola", { de: a, para: a, n: 1, t: "oferta", sdp }, { de: a, para: b, n: 1.5, t: "oferta", sdp }, { de: a, para: b, n: 100, t: "oferta", sdp }, { de: a, para: b, n: 1, t: "oferta" }, { de: a, para: b, n: 1, t: "oferta", sdp: "<script>" }, { de: a, para: b, n: 1, t: "respuesta", sdp: "v=0" + "x".repeat(SENAL_MAX) }])
    assert.equal(leeSenal(x), null);
});

test("un trozo de voz por la página: va y vuelve entero, y lo que está mal hecho no pasa", () => {
  const datos = Uint8Array.from({ length: 323 }, (_, i) => i * 7), ida = (t: Parameters<typeof empacaTrozo>[0]) => leeTrozo(empacaTrozo(t));
  for (const t of [{ opus: false, fin: false, gente: [7], datos }, { opus: true, fin: false, gente: [1, 4_000_000_000, 3, 4, 5, 6, 7], datos }, { opus: false, fin: true, gente: [12], datos: new Uint8Array(0) }])
    assert.deepEqual({ ...ida(t)!, datos: [...ida(t)!.datos] }, { ...t, datos: [...t.datos] });
  // (el servidor los recibe dentro de un búfer más grande)
  const b = empacaTrozo({ opus: true, fin: false, gente: [9], datos }), grande = new Uint8Array(b.length + 20);
  grande.set(b, 20);
  assert.deepEqual(leeTrozo(grande.subarray(20))!.gente, [9]);
  const con = (i: number, v: number) => Uint8Array.from(b, (x, k) => (k === i ? v : x));
  for (const x of [new Uint8Array(0), new Uint8Array([0]), new Uint8Array([1, 0, 1]), con(0, 2), con(1, 4), con(2, 0), con(2, 8), con(2, 255), new Uint8Array([1, 0, 1, 9, 0, 0, 0]), empacaTrozo({ opus: false, fin: false, gente: [1], datos: new Uint8Array(TROZO_MAX + 1) })]) assert.equal(leeTrozo(x), null);
});

test("de cada dos, llama uno solo", () => {
  assert.notEqual(llamaYo(a, b), llamaYo(b, a));
});
