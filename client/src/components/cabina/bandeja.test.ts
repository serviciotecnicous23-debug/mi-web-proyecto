import { test } from "node:test";
import assert from "node:assert/strict";
import type { BandejaDeCabina, MensajeDeCabina } from "@shared/cabina-mensajes";
import { conLoQueLlega, enElFiltro, filtrosCon, hace, hiloDe, sinLeer } from "./bandeja";

const m = (id: number, con: Partial<MensajeDeCabina> = {}): MensajeDeCabina => ({ id, conversacion: 1, tipo: "saludo", texto: `m${id}`, lectura: "nombre", delicado: false, delEquipo: false, apartado: false, cuando: id * 1000, visto: null, atendido: null, ...con });
const c = (id: number, con = {}) => ({ id, nombre: "Ana", lugar: "", bloqueada: false, creada: 0, ...con });
const bandeja = (): BandejaDeCabina => ({
  ajustes: { abierto: true, pregunta: "" },
  conversaciones: [c(1), c(2, { bloqueada: true }), c(3)],
  mensajes: [m(1, { visto: 5 }), m(2, { tipo: "oracion", conversacion: 3 }), m(3, { tipo: "respuesta", delEquipo: true, visto: 1 }), m(4, { conversacion: 2 }), m(5, { atendido: 9, visto: 9, apartado: true }), m(6, { tipo: "oracion" })],
});

test("cada filtro trae lo suyo, lo más nuevo primero y sin los bloqueados", () => {
  const b = bandeja(), ids = (f: Parameters<typeof enElFiltro>[1]) => enElFiltro(b, f).map((x) => x.id);
  assert.deepEqual(ids("pendientes"), [6, 2, 1]);
  assert.deepEqual(ids("oracion"), [6, 2]);
  assert.deepEqual(ids("apartados"), [5]);
  assert.deepEqual(ids("atendidos"), [5]);
  assert.deepEqual(filtrosCon(b), [["pendientes", 3], ["saludo", 1], ["oracion", 2], ["apartados", 1], ["atendidos", 1]]);
  assert.deepEqual(sinLeer(b).map((x) => x.id), [6, 2]);
  assert.deepEqual(hiloDe(b, 1).map((x) => x.id), [1, 3, 5, 6]);
  assert.deepEqual(filtrosCon({ ...b, mensajes: [] }), [["pendientes", 0]]);
});

test("lo que llega en vivo entra una sola vez y en su lugar", () => {
  let b = conLoQueLlega(bandeja(), { tipo: "mensaje", mensaje: m(7, { conversacion: 9 }), conversacion: c(9) });
  b = conLoQueLlega(b, { tipo: "mensaje", mensaje: m(7, { conversacion: 9 }), conversacion: c(9, { nombre: "Ana María" }) });
  assert.equal(b.mensajes.filter((x) => x.id === 7).length, 1);
  assert.equal(b.conversaciones.find((x) => x.id === 9)?.nombre, "Ana María");
  b = conLoQueLlega(b, { tipo: "cambio", mensajes: [m(7, { conversacion: 9, visto: 3, atendido: 4 }), m(99)] });
  assert.equal(b.mensajes.find((x) => x.id === 7)?.atendido, 4);
  assert.ok(!b.mensajes.some((x) => x.id === 99));
  assert.ok(!conLoQueLlega(b, { tipo: "borrado", mensaje: 7 }).mensajes.some((x) => x.id === 7));
  const sin = conLoQueLlega(b, { tipo: "borrada", conversacion: 1 });
  assert.deepEqual([sin.conversaciones.some((x) => x.id === 1), sin.mensajes.map((x) => x.id)], [false, [2, 4, 7]]);
  assert.equal(conLoQueLlega(b, { tipo: "conversacion", conversacion: c(3, { bloqueada: true }) }).conversaciones.find((x) => x.id === 3)?.bloqueada, true);
  assert.equal(conLoQueLlega(b, { tipo: "ajustes", ajustes: { abierto: false, pregunta: "¿?" } }).ajustes.abierto, false);
});

test("cuándo llegó, en palabras", () => {
  const ahora = new Date(2027, 0, 1, 20, 30).getTime();
  assert.equal(hace(ahora - 20_000, ahora), "ahora");
  assert.equal(hace(ahora - 5 * 60_000, ahora), "hace 5 min");
  assert.match(hace(ahora - 3 * 3600_000, ahora), /5:30/);
  assert.match(hace(ahora - 30 * 3600_000, ahora), /31/);
});
