/**
 * El sonido por la página (shared/invitado.ts): cuando la red del invitado y la de la Cabina no se dejan hablar directo, lo que dice y lo
 * que oye van en trozos por el servidor. Llega un poco después que por el directo, pero llega.
 */
import { RITMO_OPUS, RITMO_PROPIO, TROZO_MS, type Relevo, type Trozo } from "@shared/invitado";
import { Muestreo, aprieta, suelta } from "@/games/voz/sonido";
import pieza from "./relevo.worklet.js?url&no-inline";

const nada = () => undefined;
const OPUS = { codec: "opus", sampleRate: RITMO_OPUS, numberOfChannels: 1, bitrate: 48_000, opus: { frameDuration: TROZO_MS * 1000 } } as AudioEncoderConfig;
let averiguado: Promise<Relevo> | null = null;
/** Opus, entre los navegadores de la familia de Chrome, donde está probado. Con los demás, la compresión propia. */
export const loQueSabe = (): Promise<Relevo> =>
  (averiguado ??= (async () => {
    if (typeof AudioWorkletNode !== "function") return 0;
    try {
      if (!("userAgentData" in navigator) || typeof AudioEncoder !== "function" || typeof AudioDecoder !== "function") return 1;
      const [a, b] = await Promise.all([AudioEncoder.isConfigSupported(OPUS), AudioDecoder.isConfigSupported({ codec: "opus", sampleRate: RITMO_OPUS, numberOfChannels: 1 })]);
      return a.supported && b.supported ? 2 : 1;
    } catch {
      return 1;
    }
  })());

const cargadas = new WeakMap<BaseAudioContext, Promise<void>>();
const piezas = (ctx: AudioContext) => cargadas.get(ctx) ?? (cargadas.set(ctx, ctx.audioWorklet.addModule(pieza)), cargadas.get(ctx)!);

/** Aprieta lo que entra por `de` y lo entrega en trozos, mientras se le pida. */
export async function aprietaDesde(ctx: AudioContext, de: AudioNode, sale: (t: Pick<Trozo, "opus" | "datos">) => void) {
  await piezas(ctx);
  const nodo = new AudioWorkletNode(ctx, "af-toma", { numberOfOutputs: 1, channelCount: 2, channelCountMode: "max" });
  let va = false, conOpus = false, opus: AudioEncoder | null = null, falla = false, t = 0, ritmo: Muestreo | null = null, sobra = new Float32Array(0);
  const punto = { v: 0, i: 0 };
  const empieza = () => {
    const a = conOpus && !falla ? RITMO_OPUS : RITMO_PROPIO;
    ritmo = new Muestreo(ctx.sampleRate, a);
    sobra = new Float32Array(0);
  };
  nodo.port.onmessage = ({ data }: MessageEvent<Float32Array>) => {
    if (!va || !ritmo) return;
    const opusYa = conOpus && !falla, largo = ((opusYa ? RITMO_OPUS : RITMO_PROPIO) * TROZO_MS) / 1000;
    const x = ritmo.pasa(data), y = new Float32Array(sobra.length + x.length);
    y.set(sobra);
    y.set(x, sobra.length);
    let i = 0;
    for (; i + largo <= y.length; i += largo) {
      const trozo = y.slice(i, i + largo);
      if (!opusYa) {
        sale({ opus: false, datos: aprieta(trozo, punto) });
        continue;
      }
      if (opus?.state !== "configured") {
        opus = new AudioEncoder({
          output: (c) => {
            const b = new Uint8Array(c.byteLength);
            c.copyTo(b);
            if (va) sale({ opus: true, datos: b });
          },
          error: () => {
            falla = true; // (sigue con la otra)
            empieza();
          },
        });
        opus.configure(OPUS);
      }
      const s = new AudioData({ format: "f32-planar", sampleRate: RITMO_OPUS, numberOfFrames: largo, numberOfChannels: 1, timestamp: (t += TROZO_MS * 1000), data: trozo });
      opus.encode(s);
      s.close();
    }
    sobra = y.slice(i);
  };
  de.connect(nodo);
  nodo.connect(ctx.destination); // (no suena: así trabaja en todos los navegadores)
  return {
    pon(si: boolean, conOpusAhora: boolean) {
      if (si === va && conOpusAhora === conOpus) return;
      conOpus = conOpusAhora;
      va = si;
      if (si) empieza();
      nodo.port.postMessage(si);
    },
    quita() {
      va = false;
      nodo.port.onmessage = null;
      try {
        de.disconnect(nodo);
      } catch {
        /* ya no estaba */
      }
      nodo.disconnect();
      if (opus && opus.state !== "closed") opus.close();
    },
  };
}
export type Aprieta = Awaited<ReturnType<typeof aprietaDesde>>;

/** Lo que llega por la página, listo para sonar por `a`. */
export async function sueltaEn(ctx: AudioContext, a: AudioNode) {
  await piezas(ctx);
  const nodo = new AudioWorkletNode(ctx, "af-suena", { numberOfInputs: 0, outputChannelCount: [1] });
  nodo.connect(a);
  const ritmos = new Map<number, Muestreo>();
  let opus: AudioDecoder | null = null, t = 0;
  const mete = (x: Float32Array, de: number) => {
    let m = ritmos.get(de);
    if (!m) ritmos.set(de, (m = new Muestreo(de, ctx.sampleRate)));
    const y = m.pasa(x);
    nodo.port.postMessage(y, [y.buffer]);
  };
  return {
    llega(p: Pick<Trozo, "opus" | "datos">) {
      if (!p.opus) return mete(suelta(p.datos), RITMO_PROPIO);
      if (typeof AudioDecoder !== "function") return;
      if (opus?.state !== "configured") {
        opus = new AudioDecoder({
          output: (s) => {
            const x = new Float32Array(s.numberOfFrames), de = s.sampleRate;
            s.copyTo(x, { planeIndex: 0, format: "f32-planar" });
            s.close();
            mete(x, de);
          },
          error: nada, // (con el próximo trozo se abre otro)
        });
        opus.configure({ codec: "opus", sampleRate: RITMO_OPUS, numberOfChannels: 1 });
      }
      opus.decode(new EncodedAudioChunk({ type: "key", timestamp: (t += TROZO_MS * 1000), data: p.datos as Uint8Array<ArrayBuffer> }));
    },
    quita() {
      nodo.disconnect();
      if (opus && opus.state !== "closed") opus.close();
    },
  };
}
export type Suelta = Awaited<ReturnType<typeof sueltaEn>>;
