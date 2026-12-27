// El reproductor de la banda sonora con un audio fingido: que la música no se corte con mala señal, al silenciar y
// volver, al entrar y salir de un lugar, ni cuando el teléfono la pausa.
import { afterEach, beforeEach, mock, test } from "node:test";
import assert from "node:assert/strict";
import { BandaSonora, CRUCE_S, PISTAS, REINTENTA_MS, finDePista } from "../client/src/games/templo/banda-sonora";

/** Cuánto tarda en bajar cada pista (segundos), y las que no bajan. */
let red: { tarda: number; sinBajar: Set<string> };
let audios: AudioFingido[] = [];
let ctx: ContextoFingido;
const ahora = () => Date.now() / 1000;

class AudioFingido {
  src = "";
  paused = true;
  ended = false;
  duration = NaN;
  private seg = 0;
  private desde = 0;
  private corre = false;
  private espera: { ok: () => void; mal: (e: Error) => void }[] = [];
  private bajada = "";
  constructor() {
    audios.push(this);
  }
  get pista() {
    return this.src.replace("/musica/", "").replace(".m4a", "");
  }
  get currentTime() {
    return this.corre ? this.seg + (ahora() - this.desde) : this.seg;
  }
  set currentTime(v: number) {
    this.seg = v;
    this.desde = ahora();
  }
  addEventListener() {}
  removeAttribute() {}
  load() {}
  play(): Promise<void> {
    this.paused = false;
    this.ended = false;
    if (this.bajada === this.src && Number.isFinite(this.duration)) {
      this.arranca();
      return Promise.resolve();
    }
    const src = this.src;
    // cambiar de pista suelta a los que esperaban la de antes
    for (const e of this.espera.splice(0)) e.mal(Object.assign(new Error("se cambió"), { name: "AbortError" }));
    this.corre = false;
    this.duration = NaN;
    return new Promise((ok, mal) => {
      this.espera.push({ ok, mal });
      setTimeout(() => {
        if (this.src !== src) return;
        if (red.sinBajar.has(this.pista)) {
          for (const e of this.espera.splice(0)) e.mal(Object.assign(new Error("no bajó"), { name: "NotSupportedError" }));
          return;
        }
        this.bajada = src;
        this.duration = 120;
        if (!this.paused) this.arranca();
        for (const e of this.espera.splice(0)) e.ok();
      }, red.tarda * 1000);
    });
  }
  private arranca() {
    if (this.corre) return;
    this.desde = ahora();
    this.corre = true;
  }
  pause() {
    this.seg = this.currentTime;
    this.corre = false;
    this.paused = true;
    for (const e of this.espera.splice(0)) e.mal(Object.assign(new Error("se pausó"), { name: "AbortError" }));
  }
}

/** Una ganancia con sus subidas y bajadas en el tiempo, como las del navegador. */
class Ganancia {
  private pasos: { t: number; v: number; rampa: boolean }[] = [{ t: -1, v: 1, rampa: false }];
  set value(v: number) {
    this.pasos = [{ t: ctx.currentTime, v, rampa: false }];
  }
  get value() {
    const t = ctx.currentTime;
    let v = this.pasos[0].v;
    for (let i = 0; i < this.pasos.length; i++) {
      const p = this.pasos[i], q = this.pasos[i + 1];
      if (p.t > t) break;
      v = p.v;
      if (q?.rampa && q.t > t) v = p.v + ((q.v - p.v) * (t - p.t)) / (q.t - p.t);
    }
    return v;
  }
  cancelScheduledValues(t: number) {
    this.pasos = this.pasos.filter((p) => p.t < t);
    if (!this.pasos.length) this.pasos = [{ t: -1, v: 0, rampa: false }];
  }
  setValueAtTime(v: number, t: number) {
    this.pasos.push({ t, v, rampa: false });
  }
  linearRampToValueAtTime(v: number, t: number) {
    this.pasos.push({ t, v, rampa: true });
  }
}

class ContextoFingido {
  state = "running";
  private nace = ahora();
  get currentTime() {
    return ahora() - this.nace;
  }
  createMediaElementSource(el: AudioFingido) {
    return { el, connect: (n: unknown) => n, disconnect: () => undefined };
  }
  createGain() {
    const g = { gain: new Ganancia(), connect: (n: unknown) => n };
    ganancias.push(g.gain);
    return g;
  }
  resume() {
    return Promise.resolve();
  }
}
let ganancias: Ganancia[] = [];

/** Deja pasar el tiempo de a poco (los relojes son fingidos; las promesas, de verdad). */
async function pasa(seg: number, mira?: () => void) {
  for (let t = 0; t < seg - 1e-6; t += 0.05) {
    mock.timers.tick(50);
    await new Promise((r) => setImmediate(r));
    mira?.();
  }
}
/** Lo que se oye: las pistas que corren con volumen. */
const seOye = () => audios.map((a, i) => ({ pista: a.pista, seg: a.currentTime, vol: a.paused ? 0 : ganancias[i].value })).filter((v) => v.vol > 0.02);
const fuerza = () => Math.hypot(...seOye().map((v) => v.vol), 0);

let banda: BandaSonora;
beforeEach(() => {
  mock.timers.enable({ apis: ["setTimeout", "setInterval", "Date"], now: 1_800_000_000_000 });
  red = { tarda: 0.3, sinBajar: new Set() };
  audios = [];
  ganancias = [];
  ctx = new ContextoFingido();
  Object.assign(globalThis, { Audio: AudioFingido, window: { addEventListener: () => undefined, removeEventListener: () => undefined } });
  banda = new BandaSonora(ctx as unknown as AudioContext, {} as AudioNode);
});
afterEach(() => {
  banda.dispose();
  mock.timers.reset();
  for (const k of ["Audio", "window"]) delete (globalThis as Record<string, unknown>)[k];
});

test("entra la música y, al cambiar de lugar, cruza sin bajón", async () => {
  banda.poner("casa");
  await pasa(4);
  assert.equal(seOye().length, 1);
  assert.ok(PISTAS.casa.includes(seOye()[0].pista) && seOye()[0].vol === 1 && banda.sonando);
  banda.poner("huerto");
  await pasa(CRUCE_S + 1, () => assert.ok(fuerza() > 0.9, `bajó a ${fuerza()}`));
  assert.ok(PISTAS.huerto.includes(seOye()[0].pista) && seOye().length === 1);
});

test("si la pista nueva no baja, la que suena sigue hasta que entra otra", async () => {
  banda.poner("casa");
  await pasa(4);
  red.sinBajar = new Set([PISTAS.barrio[0], PISTAS.barrio[1]]);
  red.tarda = 1;
  banda.poner("barrio");
  // falle la primera que falle, nunca se queda en silencio
  await pasa(CRUCE_S + 5, () => assert.ok(fuerza() > 0.9, `bajó a ${fuerza()}`));
  assert.deepEqual(seOye().map((v) => v.pista), [PISTAS.barrio[2]]);
});

test("sin señal, el arpa; y cuando vuelve la señal, la música entra sola", async () => {
  red.sinBajar = new Set(PISTAS.casa);
  banda.poner("casa");
  await pasa(3);
  assert.equal(banda.sonando, false);
  red.sinBajar.clear();
  await pasa(REINTENTA_MS / 1000 + 3);
  assert.ok(banda.sonando && fuerza() > 0.9);
});

test("silenciar y volver enseguida: la música vuelve (esté sonando o todavía bajando)", async () => {
  for (const espera of [0.1, 8]) {
    red.tarda = 0.8;
    banda.poner("templo-dia");
    await pasa(espera);
    const antes = seOye()[0]?.pista;
    banda.poner(null);
    await pasa(0.4);
    banda.poner("templo-dia");
    await pasa(4);
    assert.equal(seOye().length, 1, `tras ${espera} s`);
    assert.ok(seOye()[0].vol > 0.99 && banda.sonando, `tras ${espera} s`);
    // y es la misma pista, sin cruzarse consigo misma
    if (antes) assert.equal(seOye()[0].pista, antes);
    banda.poner(null);
    await pasa(3);
    assert.equal(seOye().length, 0);
  }
});

test("entrar y salir antes de que baje la otra: la canción sigue, y nunca suena dos veces a la vez", async () => {
  banda.poner("barrio");
  await pasa(20);
  const [antes] = seOye();
  red.tarda = 5;
  banda.poner("mercado");
  await pasa(2);
  banda.poner("barrio");
  await pasa(9, () => {
    const oye = seOye();
    assert.equal(oye.length, 1);
    assert.equal(oye[0].pista, antes.pista);
    assert.equal(oye[0].vol, 1);
  });
  assert.ok(Math.abs(seOye()[0].seg - antes.seg - 11) < 0.2, "siguió donde iba");
});

test("si el teléfono la pausa, al volver sigue donde iba", async () => {
  banda.poner("patio");
  await pasa(10);
  const [antes] = seOye();
  for (const a of audios) a.pause();
  ctx.state = "suspended";
  await pasa(5);
  assert.equal(seOye().length, 0);
  ctx.state = "running";
  await pasa(1);
  assert.equal(seOye()[0].pista, antes.pista);
  assert.ok(seOye()[0].vol === 1 && seOye()[0].seg < antes.seg + 2);
});

test("al terminar una pista entra otra del mismo lugar", async () => {
  banda.poner("mercado");
  await pasa(4);
  const [una] = seOye();
  await pasa(finDePista(una.pista, 120), () => assert.ok(fuerza() > 0.9, `bajó a ${fuerza()}`));
  assert.equal(seOye().length, 1);
  assert.notEqual(seOye()[0].pista, una.pista);
  assert.ok(PISTAS.mercado.includes(seOye()[0].pista));
});
