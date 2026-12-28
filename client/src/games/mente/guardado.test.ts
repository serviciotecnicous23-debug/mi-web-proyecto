/** La partida a medias de «Palabras y mente»: no se pierde por abrir otro tablero y dejarlo sin tocar. */
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { guardaPartida, olvidaPartida, partidasGuardadas, type Guardada } from "./guardado";

const cosas = new Map<string, string>();
Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  value: { getItem: (k: string) => cosas.get(k) ?? null, setItem: (k: string, x: string) => void cosas.set(k, x), removeItem: (k: string) => void cosas.delete(k) },
});
beforeEach(() => cosas.clear());
const partida = (semilla: number, x: Partial<Guardada> = {}): Guardada => ({ inicio: { semilla, nivel: "normal", opciones: { l: "es" } }, jugadas: [[{ c: 1 }, 900]], t: 900, h: 1, at: semilla, ...x });

test("dejar un tablero sin tocar no borra la partida que esperaba", () => {
  guardaPartida("mosaico", partida(1));
  olvidaPartida("mosaico", partida(2));
  assert.equal(partidasGuardadas("mosaico")[0].inicio.semilla, 1);
  olvidaPartida("mosaico", JSON.parse(JSON.stringify(partida(1))));
  assert.deepEqual(partidasGuardadas("mosaico"), []);
});

test("la suelta, la del día y la de la historia no se borran entre sí", () => {
  guardaPartida("sopa", partida(1));
  guardaPartida("sopa", partida(2, { capitulo: 0 }));
  guardaPartida("sopa", partida(3, { inicio: { semilla: 3, nivel: "normal", opciones: { l: "es", dia: "2026-12-27" } } }));
  olvidaPartida("sopa", partida(2, { capitulo: 0 }));
  assert.deepEqual(partidasGuardadas("sopa").map((g) => g.inicio.semilla), [3, 1]);
});
