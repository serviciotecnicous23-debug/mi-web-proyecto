// El puente de los widgets (app-widgets.ts) con un teléfono y un servidor de mentira: npx tsx --test client/src/lib/app-widgets.test.ts
import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { QueryClient } from "@tanstack/react-query";
import type { DatosDeWidgets } from "@shared/app-widgets";
import { RUTAS } from "@shared/rutas-livianas";
import { paraElTelefono, prepararWidgets } from "./app-widgets";

const DATOS: DatosDeWidgets = {
  v: 1, cuenta: { id: 7 }, viene: [], vivo: null,
  academia: { paso: "estudiar", materia: { titulo: "La oración", nivel: 1, hechas: 2, lecciones: 8 }, leccion: { titulo: "Orar", n: 3 }, racha: null, ir: "/academia/leccion/x" },
};

test("al teléfono le llega en la lengua de la persona, con los versículos del mes", () => {
  const d = paraElTelefono(DATOS, "en", (x) => `[${x}]`);
  assert.equal(d.lengua, "en");
  assert.equal(d.academia?.materia?.titulo, "[La oración]");
  assert.equal(d.academia?.leccion?.titulo, "[Orar]");
  assert.equal(d.academia?.materia?.hechas, 2);
  assert.equal(d.versos.length, 31);
  assert.match(d.versos[0].cita, /^\[Josué 1:9\]$/);
  assert.equal(d.versos[0].ir, "/biblioteca?libro=Josu%C3%A9&cap=1&v=9", "el enlace no se traduce");
});

test("se pone al día al entrar y al estudiar; al salir, lo personal se borra aunque no haya señal", async () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const g = globalThis as any, deVerdad = g.fetch;
  g.document = { documentElement: {} };
  g.MutationObserver = class { observe() {} };
  let senal = true, pedidos = 0;
  g.fetch = async () => {
    pedidos++;
    if (!senal) throw new Error("sin señal");
    return new Response(JSON.stringify(DATOS));
  };
  const hizo: string[] = [], consultas = new QueryClient();
  const pasa = async (ms: number) => {
    mock.timers.tick(ms);
    for (let i = 0; i < 20; i++) await Promise.resolve();
    await new Promise((r) => setImmediate(r));
  };
  try {
    prepararWidgets({ nativo: async (m) => void hizo.push(m) as any, lengua: async () => ({ codigo: "es", t: (x) => x }), consultas });
    consultas.setQueryData([RUTAS.auth.me], { id: 7 });
    await pasa(2000);
    assert.deepEqual(hizo, ["poner"], "al entrar");
    // terminar una lección cambia varias cosas a la vez: un solo envío
    consultas.setQueryData(["academia", "inicio"], {});
    consultas.setQueryData(["academia", "estado"], {});
    void consultas.invalidateQueries({ queryKey: ["academia"] });
    await pasa(2000);
    assert.deepEqual(hizo, ["poner", "poner"]);
    // los mismos datos de la misma cuenta no piden nada
    consultas.setQueryData([RUTAS.auth.me], { id: 7, displayName: "Otro nombre" });
    await pasa(5000);
    assert.equal(pedidos, 2);
    senal = false;
    consultas.setQueryData([RUTAS.auth.me], null);
    await pasa(2000);
    assert.deepEqual(hizo, ["poner", "poner", "borrar"]);
    // entra otra cuenta y todavía llega lo que se preguntó con la anterior: no vuelve a la pantalla de inicio
    senal = true;
    consultas.setQueryData([RUTAS.auth.me], { id: 8 });
    await pasa(2000);
    assert.deepEqual(hizo, ["poner", "poner", "borrar"]);
  } finally {
    g.fetch = deVerdad;
    mock.timers.reset();
  }
});
