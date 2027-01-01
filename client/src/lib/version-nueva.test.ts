// Quien tenía la web abierta cuando sale una versión nueva: npx tsx --test client/src/lib/version-nueva.test.ts
// Se arma con Vite una página mínima que baja aparte un archivo (con y sin hoja de estilo) y se corre aquí, donde ese archivo no existe.
import test, { before, mock } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { build, type Plugin } from "vite";
import { esperaLaVersionNueva } from "../../../script/espera-version";
import { SE_RINDE_MS, escucharVersionNueva, recargando } from "./version-nueva";

const guardado = new Map<string, string>();
let sinGuardar = false, recargas = 0;
const ventana = Object.assign(new EventTarget(), { location: { reload: () => void recargas++ } });
Object.assign(globalThis, {
  window: ventana,
  sessionStorage: {
    getItem: (k: string) => { if (sinGuardar) throw new Error("SecurityError"); return guardado.get(k) ?? null; },
    setItem: (k: string, v: string) => void guardado.set(k, v),
  },
  // lo justo para que el cargador ponga una hoja de estilo, que no llega
  document: {
    querySelector: () => null, getElementsByTagName: () => [],
    createElement: () => Object.assign(new EventTarget(), { setAttribute() {} }),
    head: { appendChild: (hoja: EventTarget) => queueMicrotask(() => hoja.dispatchEvent(new Event("error"))) },
  },
});

const PAGINA: Record<string, string> = {
  "virtual:pagina": `export const juego = () => import("virtual:juego"); export const conHoja = () => import("virtual:con-hoja").then((m) => ({ default: m.cosa }));`,
  "virtual:juego": `export const cosa = "juego";`,
  "virtual:con-hoja": `import "virtual:hoja.css"; export const cosa = "con hoja";`,
  "virtual:hoja.css": `.x { color: red }`,
};
const mini: Plugin = { name: "mini", resolveId: (id) => (id in PAGINA ? "\0" + id : undefined), load: (id) => PAGINA[id.slice(1)] };
async function armar(...mas: Plugin[]) {
  const salida = await build({
    configFile: false, publicDir: false, logLevel: "silent", base: "https://web.test/", plugins: [mini, ...mas],
    build: { write: false, minify: false, rolldownOptions: { input: "virtual:pagina", preserveEntrySignatures: "strict" } },
  });
  const trozos = (Array.isArray(salida) ? salida : [salida]).flatMap((s) => ("output" in s ? s.output : []));
  const entrada = trozos.find((t) => t.type === "chunk" && t.isEntry);
  assert.ok(entrada?.type === "chunk");
  return (await import("data:text/javascript," + encodeURIComponent(entrada.code))) as { juego: () => Promise<unknown>; conHoja: () => Promise<unknown> };
}
/** Cómo va lo que se pidió: «espera», «vacío» o el fallo. */
async function como(pedido: Promise<unknown>) {
  let va = "espera";
  pedido.then((x) => { va = x === undefined ? "vacío" : "llegó"; }, (e: Error) => { va = "falla: " + e.message; });
  for (let i = 0; i < 60; i++) await Promise.resolve();
  await new Promise((r) => setImmediate(r)); // el import() de verdad tarda una vuelta
  return () => va;
}

let pagina: Awaited<ReturnType<typeof armar>>;
before(async () => {
  pagina = await armar(esperaLaVersionNueva());
  mock.timers.enable({ apis: ["Date", "setTimeout"], now: Date.UTC(2027, 0, 1) });
  escucharVersionNueva();
});

test("la primera vez se recarga, y lo que se pidió espera: ni falla ni llega vacío", async () => {
  assert.equal(recargando(), false);
  const pedidos = await Promise.all([como(pagina.juego()), como(pagina.conHoja()), como(pagina.juego())]);
  assert.deepEqual(pedidos.map((p) => p()), ["espera", "espera", "espera"]);
  assert.equal(recargas, 1);
  assert.equal(recargando(), true);

  mock.timers.tick(SE_RINDE_MS + 50);
  await new Promise((r) => setImmediate(r));
  assert.equal(recargando(), false, "si la recarga no salió, ya se puede anotar");
  for (const p of pedidos) assert.match(p(), /^falla: ./);
  assert.match(pedidos[1](), /Unable to preload CSS/);
});

test("si al recargar sigue faltando, se dice en seguida, y no se recarga sin parar", async () => {
  assert.match((await como(pagina.juego()))(), /^falla: ./);
  assert.match((await como(pagina.conHoja()))(), /^falla: ./);
  assert.equal(recargas, 1);
  mock.timers.tick(60_000);
  assert.equal((await como(pagina.juego()))(), "espera");
  assert.equal(recargas, 2);
});

test("un paso atrás corta la recarga en Chrome: mientras venga en camino, se pide otra vez", () => {
  ventana.dispatchEvent(new Event("popstate"));
  assert.equal(recargas, 3);
  mock.timers.tick(SE_RINDE_MS);
  ventana.dispatchEvent(new Event("popstate"));
  assert.equal(recargas, 3);
});

test("sin poder guardar cuándo se recargó, no se recarga", async () => {
  mock.timers.tick(120_000);
  sinGuardar = true;
  assert.match((await como(pagina.juego()))(), /^falla: ./);
  assert.equal(recargas, 3);
  mock.timers.reset();
});

test("si una versión nueva de Vite cambia su cargador, el armado se detiene y lo dice", async () => {
  const otro: Plugin = { name: "otro-vite", enforce: "pre", transform: (codigo, id) => (id.includes("preload-helper") ? codigo.replaceAll("throw err;", "lanzar(err);") : undefined) };
  await assert.rejects(armar(otro, esperaLaVersionNueva()), /el cargador de Vite cambió/);
});

test("la web usa las dos piezas, y no anota lo que se rompe mientras se recarga", () => {
  const leer = (que: string) => readFileSync(new URL(que, import.meta.url), "utf8");
  assert.match(leer("../main.tsx"), /^escucharVersionNueva\(\);/m);
  assert.match(leer("../../../vite.config.ts"), /plugins: \[.*esperaLaVersionNueva\(\)/);
  assert.match(leer("./fallos.ts"), /if \(recargando\(\)\) return;/);
});
