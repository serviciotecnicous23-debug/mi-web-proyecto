/** La voz por la página: las cuentas del sonido y las piezas del hilo del audio, sin navegador. Correr: node --import tsx --test client/src/games/voz/sonido.test.ts */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";
import { Muestreo, Puerta, TROZO, aprieta, suelta } from "./sonido";

const tono = (hz: number, ritmo: number, seg: number, fuerza = 0.5) => Float32Array.from({ length: Math.round(ritmo * seg) }, (_, i) => fuerza * Math.sin((2 * Math.PI * hz * i) / ritmo));
const nivel = (x: ArrayLike<number>) => Math.sqrt(Array.from(x).reduce((s, v) => s + v * v, 0) / x.length);
/** Cuánto hay de una frecuencia en un sonido (0,5: un tono de fuerza 0,5). */
const hay = (x: ArrayLike<number>, hz: number, ritmo: number) => {
  let a = 0, b = 0;
  for (let i = 0; i < x.length; i++) (a += x[i] * Math.cos((2 * Math.PI * hz * i) / ritmo)), (b += x[i] * Math.sin((2 * Math.PI * hz * i) / ritmo));
  return (2 * Math.hypot(a, b)) / x.length;
};
const porPedazos = (m: Muestreo, x: Float32Array, n: number) => {
  const l: number[] = [];
  for (let i = 0; i < x.length; i += n) l.push(...m.pasa(x.slice(i, i + n)));
  return Float32Array.from(l);
};

test("cambiar de ritmo: la voz pasa igual, lo que no cabe se quita, y los pedazos se unen sin chasquidos", () => {
  for (const [de, a] of [[48_000, 16_000], [44_100, 16_000], [16_000, 48_000], [16_000, 44_100], [24_000, 16_000], [8000, 16_000]]) {
    const x = tono(1000, de, 1), y = porPedazos(new Muestreo(de, a), x, 128);
    assert.ok(Math.abs(y.length - a) < 60, `${de}→${a}: salen ${y.length}`);
    assert.ok(Math.abs(hay(y.slice(800), 1000, a) - 0.5) < 0.01, `${de}→${a}: el tono sale con fuerza ${hay(y.slice(800), 1000, a)}`);
    // de un pedazo o de muchos, sale lo mismo
    const z = new Muestreo(de, a).pasa(x);
    for (let i = 0; i < Math.min(y.length, z.length); i++) assert.ok(Math.abs(y[i] - z[i]) < 1e-6);
    // fuera del tono no queda casi nada
    let r = 0;
    const f = 0.5;
    const c = y.slice(800, a - 800), w = (2 * Math.PI * 1000) / a;
    let p = 0, q = 0;
    for (let i = 0; i < c.length; i++) (p += c[i] * Math.cos(w * i)), (q += c[i] * Math.sin(w * i));
    for (let i = 0; i < c.length; i++) r += (c[i] - (2 * (p * Math.cos(w * i) + q * Math.sin(w * i))) / c.length) ** 2;
    assert.ok(Math.sqrt(r / c.length) < f * 0.01, `${de}→${a}: ruido ${Math.sqrt(r / c.length)}`);
  }
  // un silbido de 11 000 no cabe en 16 000 muestras: se quita, en vez de volverse otro sonido
  assert.ok(nivel(porPedazos(new Muestreo(48_000, 16_000), tono(11_000, 48_000, 0.5), 960).slice(400)) < 0.002);
  const x = tono(500, 48_000, 0.1);
  assert.equal(new Muestreo(48_000, 48_000).pasa(x), x);
});

test("apretar la voz: pesa la cuarta parte, se entiende cada trozo solo y se parece a la original", () => {
  // algo parecido a una voz: varios tonos que suben y bajan
  const x = Float32Array.from({ length: 16_000 }, (_, i) => {
    const t = i / 16_000, e = 0.35 * (0.3 + 0.7 * Math.abs(Math.sin(5 * t)));
    return e * (0.6 * Math.sin(2 * Math.PI * 180 * t) + 0.3 * Math.sin(2 * Math.PI * 720 * t) + 0.15 * Math.sin(2 * Math.PI * 2300 * t));
  });
  const e = { v: 0, i: 0 }, sale: number[] = [], trozos: Uint8Array[] = [];
  for (let i = 0; i < x.length; i += TROZO) trozos.push(aprieta(x.slice(i, i + TROZO), e));
  for (const b of trozos) {
    assert.equal(b.length, 3 + TROZO / 2);
    sale.push(...suelta(b));
  }
  let ruido = 0, voz = 0;
  for (let i = TROZO; i < x.length; i++) (ruido += (x[i] - sale[i]) ** 2), (voz += x[i] ** 2);
  const db = 10 * Math.log10(voz / ruido);
  assert.ok(db > 24, `se parece ${db.toFixed(1)} dB`);
  // el trozo 10 suena igual aunque no hayan llegado los de antes
  assert.deepEqual([...suelta(trozos[10])], sale.slice(10 * TROZO, 11 * TROZO).map((v) => Math.fround(v)));
  // ni lo más fuerte ni lo que no es un trozo la rompen
  assert.ok(suelta(aprieta(new Float32Array(TROZO).fill(9), { v: 0, i: 0 })).every((v) => Math.abs(v) <= 1));
  assert.equal(suelta(new Uint8Array([0, 0, 255, 255, 255])).length, 4);
});

test("la puerta: se abre con la voz, aguanta las pausas, se cierra con el silencio y no se deja engañar por el ventilador", () => {
  const voz = tono(300, 16_000, 0.04, 0.1), calla = new Float32Array(TROZO), veces = (p: Puerta, x: Float32Array, n: number, suenan = false) => Array.from({ length: n }, () => p.abre(x, suenan));
  const p = new Puerta();
  assert.ok(veces(p, calla, 20).every((si) => !si));
  assert.ok(p.abre(voz, false), "con la primera palabra");
  assert.ok(veces(p, calla, 10).every(Boolean), "una pausa entre palabras no la cierra");
  assert.ok(!veces(p, calla, 10).at(-1), "el silencio, sí");
  // un ruido parejo se aprende; la voz por encima se oye
  const ruido = Float32Array.from({ length: TROZO }, (_, i) => 0.008 * Math.sin(i * 7.77) * (i % 2 ? 1 : -1)), q = new Puerta();
  const l = veces(q, ruido, 400);
  assert.ok(!l.at(-1), "el ventilador deja de contar");
  assert.ok(q.abre(voz, false));
  // hablar mucho rato, con las pausas de siempre, no la cierra
  const r = new Puerta(), larga = Array.from({ length: 1500 }, (_, i) => r.abre(i % 12 === 0 ? calla : voz, false));
  assert.ok(larga.slice(1).every(Boolean));
  // lo que se cuela del altavoz no vuelve; si habla de verdad, sí
  const eco = tono(300, 16_000, 0.04, 0.01), s = new Puerta();
  veces(s, calla, 5);
  assert.ok(!s.abre(eco, true) && s.abre(eco, false));
  const t = new Puerta();
  veces(t, calla, 5);
  assert.ok(t.abre(voz, true));
  // quien habla bajito se oye aunque otro esté sonando
  const bajito = new Puerta();
  veces(bajito, calla, 5);
  assert.ok(bajito.abre(tono(300, 16_000, 0.04, 0.015), true));
});

// ---------------------------------------------------------------- las piezas del hilo del audio, tal como van a la web
type Pieza = { port: { onmessage: (e: { data: unknown }) => void; manda: unknown[] }; process: (e: Float32Array[][], s: Float32Array[][]) => boolean };
function piezas(ritmo: number) {
  const hechas: Record<string, new () => Pieza> = {};
  class AudioWorkletProcessor {
    port = { onmessage: null as unknown, manda: [] as unknown[], postMessage: (x: unknown) => void this.port.manda.push(x) };
  }
  vm.runInNewContext(readFileSync(new URL("./relevo.worklet.js", import.meta.url), "utf8"), { AudioWorkletProcessor, registerProcessor: (n: string, c: never) => void (hechas[n] = c), sampleRate: ritmo, Float32Array, Math });
  return hechas;
}
const RITMO = 48_000, BLOQUE = 128, LLEGA = RITMO * 0.04;
/** Hace sonar trozos que llegan en ciertos momentos (en milésimas; `null`: se calló) y devuelve lo que se oyó. */
function suena(llegan: [ms: number, x: Float32Array | null][], ms: number) {
  const p = new (piezas(RITMO)["voz-suena"])(), sale = new Float32Array(Math.round((ms * RITMO) / 1000)), cola = [...llegan].sort((a, b) => a[0] - b[0]);
  for (let i = 0; i + BLOQUE <= sale.length; i += BLOQUE) {
    while (cola.length && cola[0][0] <= (i / RITMO) * 1000) p.port.onmessage({ data: cola.shift()![1] });
    const o = new Float32Array(BLOQUE);
    assert.equal(p.process([], [[o]]), true);
    sale.set(o, i);
  }
  return { sale, avisos: p.port.manda as boolean[] };
}
/** Una voz de mentira: un tono seguido, partido en trozos de 40 milésimas. */
const partida = (n: number) => {
  const x = tono(400, RITMO, n * 0.04, 0.4);
  return Array.from({ length: n }, (_, i) => x.slice(i * LLEGA, (i + 1) * LLEGA));
};
const callado = (x: Float32Array, de: number, a: number) => nivel(x.slice((de * RITMO) / 1000, (a * RITMO) / 1000)) < 0.001;
/** El rato más largo sin sonido entre dos momentos, en milésimas. */
const hueco = (x: Float32Array, de: number, a: number) => {
  let m = 0, k = 0;
  for (let i = Math.round((de * RITMO) / 1000); i < (a * RITMO) / 1000; i++) (k = Math.abs(x[i]) < 0.002 ? k + 1 : 0), (m = Math.max(m, k));
  return (m / RITMO) * 1000;
};

test("sonar: con la red pareja sale todo seguido, con un retraso corto, y calla cuando la persona se calla", () => {
  const l = partida(50), { sale, avisos } = suena([...l.map((x, i): [number, Float32Array] => [i * 40, x]), [2000, null]], 2600);
  assert.ok(callado(sale, 0, 115), "espera su colchón");
  assert.ok(hueco(sale, 175, 2080) < 3, `un hueco de ${hueco(sale, 175, 2080).toFixed(1)} ms`);
  assert.ok(callado(sale, 2250, 2600));
  assert.deepEqual(avisos, [true, false]);
  assert.ok(Math.abs(hay(sale.slice(RITMO * 0.3, RITMO * 1.8), 400, RITMO) - 0.4) < 0.02);
});

test("sonar: una palabra más corta que el colchón también se oye", () => {
  const l = partida(2), { sale } = suena([[0, l[0]], [40, l[1]], [80, null]], 400);
  assert.ok(nivel(sale.slice(RITMO * 0.085, RITMO * 0.15)) > 0.2);
});

test("sonar: si la red tropieza, se guarda más y deja de cortarse; y no se queda atrasada", () => {
  // llegan de a cinco trozos cada 200 milésimas
  const l = partida(100), { sale } = suena([...l.map((x, i): [number, Float32Array] => [Math.ceil((i + 1) / 5) * 200, x]), [4100, null]], 5200);
  assert.ok(hueco(sale, 2500, 4000) < 3, `al final sigue cortándose: ${hueco(sale, 2500, 4000).toFixed(1)} ms`);
  // se traba dos segundos y llega todo junto: salta a lo último en vez de sonar dos segundos tarde
  const q = partida(100), r = suena([...q.map((x, i): [number, Float32Array] => [i >= 25 && i < 75 ? 3000 : i * 40, x]), [4040, null]], 6000);
  assert.ok(callado(r.sale, 1300, 2900));
  assert.ok(callado(r.sale, 4900, 6000), "termina a tiempo");
});

test("sonar: dos aparatos con relojes un poco distintos no se van separando", () => {
  // quien habla manda 1 % más rápido de lo que aquí se oye, un minuto seguido
  const l = partida(1500), { sale, avisos } = suena(l.map((x, i): [number, Float32Array] => [i * 39.6, x]), 59_000);
  assert.ok(hueco(sale, 300, 58_900) < 3);
  assert.deepEqual(avisos, [true]);
  // y al revés: uno por ciento más lento
  const m = suena(partida(1400).map((x, i): [number, Float32Array] => [i * 40.4, x]), 56_000);
  assert.ok(m.avisos.filter((x) => !x).length <= 4, `se cortó ${m.avisos.filter((x) => !x).length} veces en un minuto`);
});

test("el micrófono: entrega trozos de 40 milésimas solo mientras hacen falta", () => {
  const p = new (piezas(44_100)["voz-toma"])(), x = tono(200, 44_100, 1), pasa = (de: number, a: number) => { for (let i = de; i + 128 <= a; i += 128) p.process([[x.slice(i, i + 128)]], [[new Float32Array(128)]]); };
  pasa(0, 10_000);
  assert.equal(p.port.manda.length, 0);
  p.port.onmessage({ data: true });
  pasa(0, 20_000);
  const l = p.port.manda as Float32Array[];
  assert.equal(l.length, Math.floor((Math.floor(20_000 / 128) * 128) / 1764));
  assert.deepEqual([...l[1].slice(0, 5)], [...x.slice(1764, 1769)]);
  p.port.onmessage({ data: false });
  pasa(0, 10_000);
  assert.equal((p.port.manda as unknown[]).length, l.length);
  assert.equal(p.process([[]], [[new Float32Array(128)]]), true); // sin micrófono
});
