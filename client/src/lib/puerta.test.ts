// Quién pasa a las páginas que piden sesión: node --import tsx --test client/src/lib/puerta.test.ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { QueryClient, QueryObserver, onlineManager } from "@tanstack/react-query";
import { loginUrl, postLoginPath } from "./login-redirect";
import { preguntarAlMontar, puertaDe } from "./puerta";

const cuenta = { id: 1, role: "miembro" };

test("con la cuenta a la vista, pasa quien puede", () => {
  assert.equal(puertaDe({ user: cuenta, isLoading: false }), "pasa");
  assert.equal(puertaDe({ user: cuenta, isLoading: false, puede: true }), "pasa");
  assert.equal(puertaDe({ user: cuenta, isLoading: false, puede: false }), "no-es-suya");
});

test("solo se manda a entrar cuando el servidor dijo que no hay sesión", () => {
  assert.equal(puertaDe({ user: null, isLoading: false, puede: false }), "entrar");
  assert.equal(puertaDe({ user: undefined, isLoading: true, puede: false }), "cargando");
  assert.equal(puertaDe({ user: undefined, isLoading: false, puede: false }), "no-llego");
});

test("sin señal se ofrece intentar otra vez, y al volver la señal pasa", async (t) => {
  const qc = new QueryClient();
  qc.mount();
  onlineManager.setOnline(false);
  const sesion = new QueryObserver(qc, { queryKey: ["sesion"], queryFn: async () => cuenta });
  const vista = () => { const { data, isLoading } = sesion.getCurrentResult(); return puertaDe({ user: data, isLoading }); };
  const soltar = sesion.subscribe(() => {});
  t.after(() => { soltar(); qc.clear(); qc.unmount(); onlineManager.setOnline(true); });
  assert.equal(vista(), "no-llego");
  onlineManager.setOnline(true);
  await new Promise((listo) => setTimeout(listo, 50));
  assert.equal(vista(), "pasa");
});

test("lo que se acaba de preguntar y no llegó no se repite al montar otro menú; un rato después, sí", async (t) => {
  const qc = new QueryClient();
  t.after(() => qc.clear());
  let veces = 0;
  let ahora = Date.now();
  const montar = () => new QueryObserver(qc, {
    queryKey: ["sesion"], retry: false,
    queryFn: async () => { veces++; throw new Error("sin señal"); },
    retryOnMount: (consulta) => preguntarAlMontar(consulta.state, ahora),
  });
  const espera = () => new Promise((listo) => setTimeout(listo, 20));
  const primero = montar();
  t.after(primero.subscribe(() => {}));
  await espera();
  assert.deepEqual([primero.getCurrentResult().status, veces], ["error", 1]);
  // pasar de «cargando» a «Intentar otra vez» monta otro menú: sigue en pie, no vuelve a «cargando»
  const otroMenu = montar();
  t.after(otroMenu.subscribe(() => {}));
  await espera();
  assert.deepEqual([otroMenu.getCurrentResult().status, veces], ["error", 1]);
  ahora += 6000;
  t.after(montar().subscribe(() => {}));
  await espera();
  assert.equal(veces, 2);
});

test("la sesión usa ese freno", () => {
  assert.match(readFileSync("client/src/hooks/use-auth.ts", "utf8"), /retryOnMount: \(consulta\) => preguntarAlMontar\(consulta\.state\)/);
});

test("después de entrar se vuelve al mismo sitio, con su pestaña", (t) => {
  const g = globalThis as { window?: unknown };
  t.after(() => { delete g.window; });
  g.window = { location: { pathname: "/admin", search: "?tab=denuncias" } };
  const entrar = loginUrl();
  g.window = { location: { pathname: "/login", search: entrar.slice(entrar.indexOf("?")) } };
  assert.equal(postLoginPath(), "/admin?tab=denuncias");
});

const PAGINAS = ["amigos", "admin", "maestro", "reportes", "finanzas", "mi-iglesia", "certificados"].map((p) => `client/src/pages/${p}.tsx`);

for (const archivo of [...PAGINAS, "client/src/components/academia/entrada-panel.tsx"])
  test(`${archivo} decide con puertaDe`, () => {
    const codigo = readFileSync(archivo, "utf8");
    const tiene = (patron: RegExp) => patron.test(codigo);
    assert.ok(tiene(/puertaDe\(\{ user, isLoading/), "no usa puertaDe");
    assert.ok(tiene(/<NoLlego alIntentar=\{preguntarOtraVez\} \/>/), "no ofrece intentar otra vez");
    assert.ok(!tiene(/(?<![.\w])isLoading (\|\||&&)|if \(!?(isLoading|user)\)/), "decide por su cuenta si hay sesión");
    assert.ok(!tiene(/loginUrl\([^)]/), "con la dirección escrita a mano se pierde la pestaña");
    if (!archivo.endsWith("finanzas.tsx")) assert.ok(tiene(/loginUrl\(\)/), "no lleva a entrar");
    // React pide los mismos hooks en cada dibujado: ninguno después de la primera salida
    const salida = codigo.search(/^ {2}if \(puerta/m);
    assert.ok(salida > 0 && !/^ {2}(const .*= )?use[A-Z]\w*\(/m.test(codigo.slice(salida)), "un hook después de salir");
  });
