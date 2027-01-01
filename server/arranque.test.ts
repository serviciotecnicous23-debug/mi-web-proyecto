import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

// Lo que hace client/index.html si un archivo de la página no llega al abrir: reintentar dos veces y, si no, decirlo.
const html = readFileSync("client/index.html", "utf8");
const guion = html.match(/<div id="root"><\/div>\s*<script>([\s\S]*?)<\/script>/)?.[1];

/** Una página de mentira: `falla()` es el archivo que no llegó; `pasa(ms)`, el tiempo; `abre()`, la página que se pinta. */
function pagina({ veces = 0, lengua = "", conSenal = true } = {}) {
  const caja = new Map<string, string>(veces ? [["avivando:arranque", String(veces)]] : []);
  const oyentes: Record<string, ((e: unknown) => void)[]> = {};
  const relojes = new Map<number, { f: () => void; ms: number }>();
  const nodo = (tagName = "") => ({ tagName, hijos: [] as any[], style: {}, textContent: "", id: "", onclick: null as null | (() => void), setAttribute() {}, appendChild(n: any) { this.hijos.push(n); }, remove() { cuerpo.hijos = cuerpo.hijos.filter((x: any) => x !== this); } });
  const cuerpo = nodo("BODY");
  const raiz = { firstChild: null as unknown };
  let recargas = 0;
  let alPintar = (_: unknown, __: unknown) => {};
  let n = 0;
  const avisos: { a: string; cuerpo: string }[] = [];
  const navigator = { onLine: conSenal, sendBeacon: (a: string, b: { cuerpo: string }) => avisos.push({ a, ...b }) };
  vm.runInNewContext(guion!, {
    document: { getElementById: () => raiz, createElement: (t: string) => nodo(t.toUpperCase()), body: cuerpo },
    sessionStorage: { getItem: (k: string) => caja.get(k) ?? null, setItem: (k: string, v: string) => caja.set(k, v), removeItem: (k: string) => caja.delete(k) },
    localStorage: { getItem: () => lengua || null },
    location: { reload: () => recargas++, pathname: "/academia" },
    Blob: class { cuerpo: string; constructor(partes: string[]) { this.cuerpo = partes.join(""); } },
    navigator, String, Number,
    addEventListener: (que: string, f: (e: unknown) => void) => (oyentes[que] ??= []).push(f),
    setTimeout: (f: () => void, ms: number) => (relojes.set(++n, { f, ms }), n),
    clearTimeout: (id: number) => relojes.delete(id),
    MutationObserver: class { constructor(f: typeof alPintar) { alPintar = f; } observe() {} },
  });
  return {
    falla: (x: object = { tagName: "SCRIPT", type: "module" }) => oyentes.error.forEach((f) => f({ target: x })),
    /** Algo se rompe antes de pintar nada (un navegador que no entiende el código). */
    rompe: (message: string) => oyentes.error.forEach((f) => f({ target: {}, message })),
    avisos: () => avisos.map((a) => ({ a: a.a, ...JSON.parse(a.cuerpo) })),
    pasa: (ms: number) => [...relojes].forEach(([id, r]) => r.ms <= ms && relojes.delete(id) && r.f()),
    vuelve: () => ((navigator.onLine = true), (oyentes.online ?? []).forEach((f) => f({}))),
    abre: () => ((raiz.firstChild = {}), alPintar([], { disconnect() {} })),
    recargas: () => recargas,
    guardado: () => caja.get("avivando:arranque"),
    dice: () => cuerpo.hijos.flatMap((c: any) => c.hijos.map((h: any) => h.textContent)).filter(Boolean),
  };
}

test("si un archivo no llega, la página se abre otra vez sola, dos veces como mucho", () => {
  const p = pagina();
  p.falla();
  p.falla();
  assert.deepEqual(p.dice(), ["Abriendo…"]);
  p.pasa(1000);
  assert.equal(p.recargas(), 1);
  assert.equal(p.guardado(), "1");
  const tercera = pagina({ veces: 2 });
  tercera.falla();
  tercera.pasa(60_000);
  assert.equal(tercera.recargas(), 0, "ya no insiste sola");
  assert.equal(tercera.dice()[0], "Está tardando más de lo normal");
  assert.equal(tercera.dice().at(-1), "Intentar otra vez");
});

test("sin señal, espera a que vuelva", () => {
  const p = pagina({ conSenal: false });
  p.falla();
  p.pasa(5000);
  assert.equal(p.recargas(), 0);
  p.vuelve();
  assert.equal(p.recargas(), 1);
});

test("al abrirse, no queda nada encima; y una imagen que falta no cuenta", () => {
  const p = pagina({ veces: 1, lengua: "en" });
  p.falla({ tagName: "IMG" });
  assert.deepEqual(p.dice(), []);
  p.pasa(12_000);
  assert.equal(p.dice()[0], "This is taking longer than usual");
  p.abre();
  assert.deepEqual(p.dice(), []);
  assert.equal(p.guardado(), undefined);
  p.falla();
  p.pasa(60_000);
  assert.equal(p.recargas(), 0);
});

test("si no abre, la web se entera una vez; mientras reintenta, sin señal o ya abierta, no", () => {
  const p = pagina({ veces: 2 });
  p.falla();
  p.falla();
  assert.deepEqual(p.avisos(), [{ a: "/api/fallos", tipo: "arranque", lugar: "/academia", mensaje: "No llegó un archivo de la página" }]);
  const viejo = pagina();
  viejo.rompe("SyntaxError: Unexpected token '?'");
  viejo.rompe("otra cosa");
  assert.deepEqual(viejo.avisos().map((a) => a.mensaje), ["SyntaxError: Unexpected token '?'"]);
  const primera = pagina();
  primera.falla();
  const sinSenal = pagina({ veces: 2, conSenal: false });
  sinSenal.falla();
  const abierta = pagina();
  abierta.abre();
  abierta.rompe("algo de después");
  for (const q of [primera, sinSenal, abierta]) assert.deepEqual(q.avisos(), []);
});
