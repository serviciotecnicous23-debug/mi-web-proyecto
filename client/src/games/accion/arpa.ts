/**
 * El arpa de «El salterio», hecha aquí: cada cuerda es un soplo de ruido que da vueltas por un filtro hasta apagarse (Karplus y
 * Strong), que es como se porta una cuerda punteada de verdad. Cada nota se calcula una sola vez. Todo suena en la misma sala: el eco
 * de un palacio de piedra.
 */
import { audio, salida } from "@/games/templo/mesa/mesa-sonido";

const notas = new Map<number, AudioBuffer>();
let sala: { c: AudioContext; entra: GainNode } | null = null;
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);

function eco(c: AudioContext): GainNode {
  if (sala?.c === c) return sala.entra;
  const entra = c.createGain(), moja = c.createGain(), v = c.createConvolver(), n = Math.floor(c.sampleRate * 2.1), b = c.createBuffer(2, n, c.sampleRate);
  for (let k = 0; k < 2; k++) {
    const d = b.getChannelData(k);
    for (let i = 0, y = 0; i < n; i++) {
      // las piedras se comen primero lo agudo
      y += ((Math.random() * 2 - 1) * (1 - i / n) ** 3.4 - y) * (0.5 - 0.36 * (i / n));
      d[i] = y;
    }
  }
  v.buffer = b;
  moja.gain.value = 0.42;
  entra.connect(salida()!);
  entra.connect(v).connect(moja).connect(salida()!);
  sala = { c, entra };
  return entra;
}
function cuerda(c: AudioContext, m: number): AudioBuffer {
  const ya = notas.get(m);
  if (ya?.sampleRate === c.sampleRate) return ya;
  const sr = c.sampleRate, f = hz(m), dura = Math.max(1.7, 4.4 - (m - 40) * 0.055), n = Math.floor(sr * dura), b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
  // la vuelta mide lo que mide la nota; el pedacito que no cabe en muestras enteras lo pone un filtro que solo atrasa
  const larga = sr / f - 0.5, N = Math.floor(larga - 0.1), resto = larga - N, q = (1 - resto) / (1 + resto), queda = 10 ** (-3 / (f * dura * 1.25));
  const soplo = new Float32Array(N), punto = Math.max(1, Math.floor(N * 0.24)), blando = Math.min(0.85, 0.2 + f / 1500);
  for (let i = 0, y = 0; i < N; i++) soplo[i] = y += (Math.random() * 2 - 1 - y) * blando;
  const medio = soplo.reduce((x, y) => x + y, 0) / N;
  let v0 = 0, o = 0, tope = 0;
  for (let i = 0; i < n; i++) {
    const v = i > N ? (d[i - N] + d[i - N - 1]) / 2 : 0;
    o = q * v + v0 - q * o;
    v0 = v;
    d[i] = (i < N ? soplo[i] - medio - (soplo[(i - punto + N) % N] - medio) * 0.85 : 0) + queda * o;
    tope = Math.max(tope, Math.abs(d[i]));
  }
  const entra = sr * 0.0015, sale = sr * 0.12;
  for (let i = 0; i < n; i++) d[i] *= (0.9 / tope) * Math.min(1, i / entra, (n - i) / sale);
  notas.set(m, b);
  return b;
}
/** Deja calculadas las notas que se van a usar, para que la primera no llegue tarde. */
export function afina(ms: Iterable<number>) {
  const c = audio();
  if (c && salida()) for (const m of ms) cuerda(c, m);
}
/** Puntea una nota (MIDI), dentro de `cuando` segundos. */
export function arpa(m: number, vol = 0.5, cuando = 0) {
  const c = audio();
  if (!c || !salida()) return;
  const s = c.createBufferSource(), g = c.createGain();
  s.buffer = cuerda(c, m);
  g.gain.value = vol;
  s.connect(g).connect(eco(c));
  s.start(c.currentTime + cuando);
  s.onended = () => g.disconnect();
}
/** El fondo: unas voces suaves que entran y salen despacio, debajo del arpa. */
export function coro(ms: number[], dura: number, cuando = 0, vol = 0.03) {
  const c = audio();
  if (!c || !salida()) return;
  const t = c.currentTime + cuando, g = c.createGain(), f = c.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = 850;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + Math.min(0.35, dura * 0.4));
  g.gain.setValueAtTime(vol, t + dura * 0.8);
  g.gain.linearRampToValueAtTime(0.0001, t + dura + 0.35);
  f.connect(g).connect(eco(c));
  for (const m of ms) for (const des of [-4, 5]) {
    const o = c.createOscillator();
    o.type = des < 0 ? "triangle" : "sawtooth";
    o.detune.value = des;
    o.frequency.value = hz(m);
    o.connect(f);
    o.start(t);
    o.stop(t + dura + 0.4);
    o.onended = () => (o.disconnect(), g.disconnect());
  }
}
