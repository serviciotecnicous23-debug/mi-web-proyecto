/** Las finanzas: las cuentas del periodo, los montos escritos a mano y lo que se acepta al anotar (shared/finanzas.ts, server/finanzas.ts). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { FORMA_DE } from "./finanzas";
import { armarFinanzas, enMoneda, leerMonto, nombreForma, nombreTipo, totalesPorMoneda, type Movimiento } from "@shared/finanzas";
import { diaDeLaSede } from "@shared/visitas";

const HOY = "2026-12-25";
const f = { desde: "2026-12-01", hasta: HOY };
let id = 0;
const mov = (x: Partial<Movimiento>): Movimiento => ({ id: ++id, clase: "entrada", nombre: "Ana", tipo: "diezmo", monto: 100, moneda: "USD", forma: "efectivo", region: null, notas: null, dia: "2026-12-10", confirmada: true, sola: false, anoto: null, ...x });

test("entró menos salió, en dólares, comparado con el mismo pedazo del mes de antes", () => {
  const x = armarFinanzas([
    mov({ monto: 120.1 }), mov({ monto: 80.2, nombre: "Luis", tipo: "ofrenda", forma: "zelle", region: "Texas" }), mov({ clase: "gasto", nombre: "La luz", tipo: "local", monto: 60 }),
    mov({ monto: 50, dia: "2026-11-10" }), mov({ clase: "gasto", nombre: "Agua", tipo: "local", monto: 20, dia: "2026-11-25" }),
    mov({ monto: 999, dia: "2026-11-28" }), // después del 25: no entra en la comparación
  ], f, HOY, []);
  assert.deepEqual([x.entro.total, x.entro.antes, x.salio.total, x.salio.antes], [200.3, 50, 60, 20]);
  assert.equal(x.entro.valores.length, 25);
  assert.equal(x.entro.valores[9], 200.3);
  assert.equal(x.entro.valoresAntes[9], 50);
  assert.equal(x.movimientos.length, 3);
  const lista = (cual: string) => x.listas.find((l) => l.id === cual)!.filas;
  assert.deepEqual(lista("personas"), [{ nombre: "Ana", n: 120.1 }, { nombre: "Luis", n: 80.2 }]);
  assert.deepEqual(lista("gastos"), [{ nombre: "Local y servicios", n: 60 }]);
  assert.deepEqual(lista("regiones"), [{ nombre: "Texas", n: 80.2 }]);
});

test("otra moneda no se suma a los dólares, y lo que está sin confirmar no cuenta", () => {
  const x = armarFinanzas([mov({}), mov({ moneda: "MXN", monto: 500 }), mov({ moneda: "MXN", monto: 200, clase: "gasto", tipo: "viajes" }), mov({ monto: 25, confirmada: false })], f, HOY, []);
  assert.equal(x.entro.total, 100);
  assert.deepEqual(x.otras, [{ moneda: "MXN", entro: 500, salio: 200 }]);
  assert.equal(x.movimientos.length, 4);
});

test("los montos se leen como la gente los escribe", () => {
  const casos: [string, number | null][] = [["120", 120], ["45.50", 45.5], ["45,5", 45.5], ["1,250.50", 1250.5], ["1.250,50", 1250.5], ["$1,250", 1250], ["1.250", 1250], [" 30 ", 30], ["0", null], ["", null], ["veinte", null], ["-5", null], ["12a", null], ["1e9", null]];
  for (const [escrito, n] of casos) assert.equal(leerMonto(escrito), n, escrito);
});

test("al anotar se pide lo necesario y no se acepta lo que no es", () => {
  const bien = { nombre: " Ana ", tipo: "diezmo", monto: 20, moneda: "USD", forma: "efectivo", region: "", notas: null, dia: diaDeLaSede() };
  assert.deepEqual(FORMA_DE.entrada.parse(bien), { ...bien, nombre: "Ana", region: null });
  for (const mal of [{ nombre: "  " }, { monto: 0 }, { monto: -4 }, { monto: "20" }, { moneda: "BTC" }, { forma: "trueque" }, { tipo: "local" }, { dia: "2999-01-01" }, { dia: "ayer" }]) assert.equal(FORMA_DE.entrada.safeParse({ ...bien, ...mal }).success, false, JSON.stringify(mal));
  assert.equal(FORMA_DE.gasto.safeParse({ ...bien, tipo: "local" }).success, true);
  assert.equal(FORMA_DE.gasto.safeParse(bien).success, false);
});

test("los nombres y las cifras se dicen bien", () => {
  assert.deepEqual([nombreTipo("entrada", "mision"), nombreTipo("gasto", "ayuda"), nombreForma("zelle"), nombreForma("deposito")], ["Misiones", "Ayudas", "Zelle", "Deposito"]);
  assert.deepEqual([enMoneda(120, "USD"), enMoneda(45.5, "USD"), enMoneda(500, "MXN")], ["$120", "$45.50", "500 MXN"]);
  assert.deepEqual(totalesPorMoneda([{ monto: 10, moneda: "PEN" }, { monto: 0.1, moneda: "USD" }, { monto: 0.2, moneda: "USD" }]), [{ moneda: "USD", total: 0.3 }, { moneda: "PEN", total: 10 }]);
});

test("todas las rutas de las finanzas son solo para la Administración", () => {
  const codigo = readFileSync(new URL("./finanzas.ts", import.meta.url), "utf8");
  const rutas = [...codigo.matchAll(/app\.(?:get|post|patch|delete)\("([^"]+)", (\w+)\(/g)];
  assert.equal(rutas.length, 10);
  for (const [, ruta, envuelve] of rutas) assert.equal(envuelve, "responder", ruta);
  assert.match(codigo, /if \(!administra\(req\)\) return res\.sendStatus\(403\);/);
});
