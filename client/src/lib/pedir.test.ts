// Pedir algo al servidor cuando la red no ayuda (27-dic): lo que no se puede leer no llegó, aunque la respuesta diga que todo está
// bien. Antes pasaba por bueno y vacío: se borraba lo que se veía y un examen a medias se cerraba con lo escrito.
import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { pedir as pedirSitio, type Fallo } from "./pedir";
import { ErrorAcademia, pedir as pedirAcademia, reintentar } from "../components/academia/api";
import { ErrorCuaderno, pedir as pedirCuaderno, reintentar as reintentarCuaderno } from "../components/cuaderno/api";

const deVerdad = globalThis.fetch;
const navegador = Object.getOwnPropertyDescriptor(globalThis, "navigator");
afterEach(() => {
  globalThis.fetch = deVerdad;
  if (navegador) Object.defineProperty(globalThis, "navigator", navegador);
});
const contesta = (cuerpo: string | null, estado = 200, tipo = "application/json") => {
  globalThis.fetch = async () => new Response(cuerpo, { status: estado, headers: cuerpo === null ? {} : { "Content-Type": tipo } });
};
const internet = (si: boolean) => Object.defineProperty(globalThis, "navigator", { value: { onLine: si }, configurable: true });
const TRES = [["sitio", pedirSitio], ["academia", pedirAcademia], ["cuaderno", pedirCuaderno]] as const;
const SIN_CONEXION = /No hubo conexión con la página|No se pudo conectar/;

test("pedir: los datos llegan tal cual, también si son «nada»", async () => {
  for (const [quien, pedir] of TRES) {
    contesta('{"a":1}');
    assert.deepEqual(await pedir("GET", "/api/x"), { a: 1 }, quien);
    contesta("null");
    assert.equal(await pedir("GET", "/api/x"), null, quien);
  }
});

test("pedir: una respuesta «correcta» que no se puede leer es una falla de conexión", async () => {
  for (const [quien, pedir] of TRES) {
    for (const [que, cuerpo, tipo] of [["la entrada de un wifi", "<!doctype html><h1>Wifi</h1>", "text/html; charset=utf-8"], ["cortada", '{"nota":{"titu', "application/json"], ["vacía", "", "application/json"]] as const) {
      contesta(cuerpo, 200, tipo);
      await assert.rejects(pedir("GET", "/api/x"), SIN_CONEXION, `${quien}: ${que}`);
    }
    contesta("<h1>Wifi</h1>", 200, "text/html");
    await assert.rejects(pedir("POST", "/api/x", {}), SIN_CONEXION, `${quien}: al enviar, la entrada de un wifi`);
  }
  // en la academia y el cuaderno, al enviar siempre vuelve algo: si llega cortado, el examen no se da por entregado
  for (const pedir of [pedirAcademia, pedirCuaderno]) {
    contesta('{"paso":', 200);
    await assert.rejects(pedir("POST", "/api/x", {}), SIN_CONEXION);
  }
  // y en el cuaderno, un «esta nota cambió» cortado: sin la nota que trae no se sabe qué hacer, así que se manda otra vez
  contesta('{"conflicto":true,"nota":{"titu', 409);
  await assert.rejects(pedirCuaderno("PUT", "/api/x", {}), (e: Error) => SIN_CONEXION.test(e.message) && !(e instanceof ErrorCuaderno));
});

test("pedir (sitio): al guardar, el servidor puede contestar sin datos", async () => {
  contesta(null, 204);
  assert.equal(await pedirSitio("DELETE", "/api/x"), undefined);
  contesta("OK", 200, "text/plain; charset=utf-8"); // res.sendStatus(200)
  assert.equal(await pedirSitio("POST", "/api/x", {}), undefined);
});

test("pedir: un error del servidor trae su mensaje y su estado", async () => {
  contesta('{"message":"No existe."}', 404);
  await assert.rejects(pedirSitio("GET", "/api/x"), (e: Fallo) => e.message === "No existe." && e.estado === 404);
  await assert.rejects(pedirAcademia("GET", "/api/x"), (e: ErrorAcademia) => e.message === "No existe." && e.status === 404);
  await assert.rejects(pedirCuaderno("GET", "/api/x"), (e: ErrorCuaderno) => e.message === "No existe." && e.status === 404);
  contesta("<h1>502</h1>", 502, "text/html");
  await assert.rejects(pedirAcademia("GET", "/api/x"), (e: ErrorAcademia) => e.status === 502 && !/</.test(e.message));
});

test("reintentar: dos veces más si es pasajero; ni lo que no existe, ni lo que ya tardó, ni sin internet", () => {
  internet(true);
  for (const [r, falla] of [
    [reintentar, (estado: number, ms: number) => new ErrorAcademia("x", estado, null, ms)],
    [reintentarCuaderno, (estado: number, ms: number) => Object.assign(estado ? new ErrorCuaderno("x", estado, null) : new Error("x"), { ms })],
  ] as [(n: number, e: any) => boolean, (estado: number, ms: number) => Error][]) {
    for (const estado of [0, 429, 500, 503]) assert.deepEqual([0, 1, 2].map((n) => r(n, falla(estado, 200))), [true, true, false], String(estado));
    for (const estado of [400, 401, 403, 404, 409]) assert.equal(r(0, falla(estado, 200)), false, String(estado));
    assert.equal(r(0, falla(503, 4100)), false, "ya tardó");
    internet(false);
    assert.equal(r(0, falla(0, 5)), false, "sin internet quedaría en pausa, sin datos ni error");
    internet(true);
  }
});
