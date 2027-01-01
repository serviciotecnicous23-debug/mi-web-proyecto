// La voz que pasa por el servidor: a quién le llega, cuánto puede mandar cada quien y el tope de datos del mes.
import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { empacaTrozo, leeTrozo, type ModoVoz } from "@shared/voz";

process.env.DATABASE_URL ??= "postgres://nadie@127.0.0.1:1/nada";
delete process.env.VOZ_MB_AL_MES;
const { gastaVoz, quedaVoz, reparte, sinRelevo } = await import("./voz");
const { pool } = await import("./db");

const voz = (modo: ModoVoz, r?: 1 | 2) => ({ id: "ab".repeat(8), modo, ...(r ? { r } : {}) });
const trozo = (...gente: number[]) => empacaTrozo({ opus: true, fin: false, gente, datos: new Uint8Array([5, 6, 7]) });
/** Ana habla; Beto y Carla están en la voz; Dora solo oye; Elías no entró a la voz; Fina tiene un teléfono que no sabe. */
const sala = [
  { u: 1, pj: 101, voz: voz("habla", 2) }, { u: 2, pj: 102, voz: voz("habla", 2) }, { u: 3, pj: 103, voz: voz("mudo", 1) },
  { u: 4, pj: 104, voz: voz("oye", 1) }, { u: 5, pj: 105 }, { u: 6, pj: 106, voz: voz("habla") },
];

test("le llega solo a quien hace falta, si es de la sala y está en la voz; y dice quién habló", () => {
  const r = reparte(sala, 1, trozo(102, 104), 0)!;
  assert.deepEqual(r.a, [2, 4]);
  assert.deepEqual({ ...leeTrozo(r.sale)!, datos: [...leeTrozo(r.sale)!.datos] }, { opus: true, fin: false, gente: [101], datos: [5, 6, 7] });
  // ni a uno mismo, ni a quien no está en la voz, ni a un teléfono que no sabe, ni a alguien de otra sala
  assert.deepEqual(reparte(sala, 1, trozo(101, 105, 106, 900), 0)!.a, []);
});

test("con el micrófono cerrado, solo oyendo o sin estar en la voz, no pasa nada; lo mal hecho, tampoco", () => {
  for (const u of [3, 4, 5, 6, 77]) assert.equal(reparte(sala, u, trozo(102), 0), null);
  for (const b of [new Uint8Array(0), new Uint8Array([0]), new Uint8Array(900).fill(1), new Uint8Array([9, 9, 9, 9])]) assert.equal(reparte(sala, 1, b, 0), null);
});

test("nadie puede mandar de más: lo que sobra se bota, y al rato vuelve a pasar", () => {
  const otra = [{ u: 50, pj: 1, voz: voz("habla", 1) }, { u: 51, pj: 2, voz: voz("oye", 1) }], pasan = (n: number, at: number) => Array.from({ length: n }, () => reparte(otra, 50, trozo(2), at)).filter(Boolean).length;
  assert.equal(pasan(500, 1000), 90);
  assert.equal(pasan(500, 2000), 60);
  // a su paso normal (25 por segundo) no se pierde ninguno
  let n = 0;
  for (let i = 0; i < 1000; i++) n += pasan(1, 3000 + i * 40);
  assert.equal(n, 1000);
});

test("el tope del mes: al llegar se acaba, el mes que viene empieza de cero, y el camino directo sigue", async () => {
  const base: Record<string, number> = { "2027-01": 499_000_000 };
  const q = mock.method(pool, "query", (async (_sql: string, [mes, suma]: [string, number]) => ({ rows: [{ bytes: String((base[mes] = (base[mes] ?? 0) + suma)) }] })) as never);
  const enero = Date.UTC(2027, 0, 20), sigue = () => new Promise((ok) => setImmediate(ok));
  assert.equal(quedaVoz(enero), true);
  await sigue(); // (ya supo por la base lo que iba gastado)
  gastaVoz(500_000);
  assert.equal(quedaVoz(enero), true);
  gastaVoz(600_000);
  assert.equal(quedaVoz(enero), false);
  assert.equal(quedaVoz(Date.UTC(2027, 1, 1, 0, 1)), true);
  await sigue();
  assert.equal(quedaVoz(Date.UTC(2027, 1, 2)), true);
  assert.equal(base["2027-02"], 0);
  q.mock.restore();
  assert.deepEqual(sinRelevo(voz("habla", 2)), voz("habla"));
});
