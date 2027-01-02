// El número del ícono de la web instalada: el mismo con la página abierta (client/src/lib/numero-del-icono.ts) y cerrada
// (client/public/sw.js, al llegar un aviso). Corre el trabajador de fondo de verdad, con un navegador de mentira.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { numeroDelIcono } from "../client/src/lib/numero-del-icono";

const contesta = (total: number, estado = 200) => async () => new Response(JSON.stringify({ total }), { status: estado });
function icono() {
  const puesto: (number | "borrado")[] = [];
  return { puesto, setAppBadge: async (n?: number) => void puesto.push(n ?? 0), clearAppBadge: async () => void puesto.push("borrado") };
}

/** Llega un aviso con la página cerrada. */
async function llegaUnAviso(red: () => Promise<Response>, navegador: object) {
  const oyentes: Record<string, (e: any) => void> = {}, avisos: string[] = [];
  const self = { addEventListener: (q: string, f: (e: any) => void) => (oyentes[q] = f), navigator: navegador, location: { origin: "https://ejemplo.test" }, registration: { showNotification: async (t: string) => void avisos.push(t) }, clients: {} };
  vm.runInNewContext(readFileSync(new URL("../client/public/sw.js", import.meta.url), "utf8"), { self, caches: {}, fetch: red, URL, Response, console });
  let espera: Promise<unknown> = Promise.resolve();
  oyentes.push({ data: { json: () => ({ title: "Mensaje de la Administración", body: "Hola", url: "/mensajes?to=1" }) }, waitUntil: (p: Promise<unknown>) => (espera = p) });
  await espera;
  return avisos;
}

test("con la página cerrada, el aviso sale y el ícono lleva lo que está sin leer", async () => {
  const con3 = icono();
  assert.deepEqual(await llegaUnAviso(contesta(3), con3), ["Mensaje de la Administración"]);
  assert.deepEqual(con3.puesto, [3]);
});

test("si no se puede contar, el aviso sale igual y el número se queda como estaba", async () => {
  for (const red of [contesta(3, 401), async () => { throw new Error("sin señal"); }]) {
    const i = icono();
    assert.equal((await llegaUnAviso(red, i)).length, 1);
    assert.deepEqual(i.puesto, []);
  }
  assert.equal((await llegaUnAviso(contesta(3), {})).length, 1, "un navegador que no tiene número");
});

test("con la página abierta es la misma cuenta; al leerlo todo o al salir, se borra", async () => {
  const deVerdad = globalThis.fetch, i = icono();
  try {
    globalThis.fetch = contesta(2) as typeof fetch;
    await numeroDelIcono(true, i);
    globalThis.fetch = contesta(0) as typeof fetch;
    await numeroDelIcono(true, i);
    globalThis.fetch = contesta(9, 503) as typeof fetch;
    await numeroDelIcono(true, i);
    globalThis.fetch = (async () => assert.fail("sin cuenta no se pregunta")) as typeof fetch;
    await numeroDelIcono(false, i);
  } finally {
    globalThis.fetch = deVerdad;
  }
  assert.deepEqual(i.puesto, [2, "borrado", "borrado"]);
});
