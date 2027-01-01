/**
 * La voz por la página (shared/voz.ts), para con quien no se logra el camino directo. Lo que oye el micrófono se aprieta y se manda
 * solo mientras alguien habla; lo que llega se suelta y pasa a su pieza del hilo del sonido, que aguanta los tropiezos de la red
 * (relevo.worklet.js). Las cuentas, en sonido.ts; quién habla con quién, en voz-red.ts.
 */
import { RITMO_VOZ, TROZO_MS, empacaTrozo, type TrozoVoz } from "@shared/voz";
import { Muestreo, Puerta, TROZO, aprieta, suelta } from "./sonido";
import pieza from "./relevo.worklet.js?url&no-inline";

const nada = () => null;

/**
 * Opus pesa la cuarta parte y suena más limpio, pero cada navegador lo trae a su modo: se usa entre los de la familia de Chrome (casi
 * todos los Android y las computadoras), donde está probado. Con los demás (el iPhone), la compresión propia de sonido.ts.
 */
const OPUS: AudioEncoderConfig = { codec: "opus", sampleRate: RITMO_VOZ, numberOfChannels: 1, bitrate: 18_000 };
let clave: AudioEncoderConfig | null = null;
let averiguado: Promise<0 | 1 | 2> | null = null;
async function averigua(): Promise<0 | 1 | 2> {
  if (typeof AudioWorkletNode !== "function") return 0;
  try {
    if (!("userAgentData" in navigator) || typeof AudioEncoder !== "function" || typeof AudioDecoder !== "function") return 1;
    const mia = { ...OPUS, opus: { frameDuration: TROZO_MS * 1000, application: "voip" } } as AudioEncoderConfig;
    if ((await AudioEncoder.isConfigSupported(mia)).supported) clave = mia;
    return (await AudioDecoder.isConfigSupported({ codec: "opus", sampleRate: 48_000, numberOfChannels: 1 })).supported ? 2 : 1;
  } catch {
    return 1;
  }
}

// ---------------------------------------------------------------- lo que llega
type Salida = { ctx: AudioContext; por: MediaStreamAudioDestinationNode; a: HTMLAudioElement; lista: Promise<boolean>; despierta: () => void };
type Voz = { nodo: AudioWorkletNode; suena: boolean; opus: AudioDecoder | null; t: number; ritmos: Map<number, Muestreo> };
let salida: Salida | null = null;
const voces = new Map<number, Voz>();

/** Sale por un reproductor de la página, como la voz directa: así el teléfono le quita el eco al micrófono y suena aunque esté en silencio. */
function abre(): Salida {
  if (salida) return salida;
  const ctx = new AudioContext({ latencyHint: "interactive" }), por = ctx.createMediaStreamDestination(), a = document.body.appendChild(Object.assign(new Audio(), { autoplay: true, hidden: true }));
  a.srcObject = por.stream;
  // si el teléfono no deja sonar sin un toque, o lo paró una llamada, suena con el próximo
  const despierta = () => {
    if (ctx.state !== "running") void ctx.resume().catch(nada);
    if (a.paused) void a.play().catch(nada);
  };
  despierta();
  addEventListener("pointerdown", despierta);
  document.addEventListener("visibilitychange", despierta);
  return (salida = { ctx, por, a, despierta, lista: ctx.audioWorklet.addModule(pieza).then(() => true, () => false) });
}
function quita(pj: number) {
  const v = voces.get(pj);
  if (!v) return;
  voces.delete(pj);
  v.nodo.disconnect();
  if (v.opus && v.opus.state !== "closed") v.opus.close();
}
function cierraSalida() {
  const s = salida;
  if (!s) return;
  salida = null;
  for (const pj of [...voces.keys()]) quita(pj);
  removeEventListener("pointerdown", s.despierta);
  document.removeEventListener("visibilitychange", s.despierta);
  s.a.srcObject = null;
  s.a.remove();
  void s.ctx.close().catch(nada);
}
function vozDe(pj: number, s: Salida): Voz {
  const ya = voces.get(pj);
  if (ya) return ya;
  const nodo = new AudioWorkletNode(s.ctx, "voz-suena", { numberOfInputs: 0, outputChannelCount: [1] }), v: Voz = { nodo, suena: false, opus: null, t: 0, ritmos: new Map() };
  nodo.port.onmessage = (e) => void (v.suena = e.data === true);
  nodo.connect(s.por);
  voces.set(pj, v);
  return v;
}
function mete(v: Voz, x: Float32Array, ritmo: number) {
  let m = v.ritmos.get(ritmo);
  if (!m) v.ritmos.set(ritmo, (m = new Muestreo(ritmo, v.nodo.context.sampleRate)));
  const y = m.pasa(x);
  v.nodo.port.postMessage(y, [y.buffer]);
}
function descifra(v: Voz, datos: Uint8Array) {
  if (v.opus?.state !== "configured") {
    v.opus = new AudioDecoder({
      output: (s) => {
        const x = new Float32Array(s.numberOfFrames), ritmo = s.sampleRate;
        s.copyTo(x, { planeIndex: 0, format: "f32-planar" });
        s.close();
        mete(v, x, ritmo);
      },
      error: nada, // (con el próximo trozo se abre otro)
    });
    v.opus.configure({ codec: "opus", sampleRate: 48_000, numberOfChannels: 1 });
  }
  v.opus.decode(new EncodedAudioChunk({ type: "key", timestamp: (v.t += TROZO_MS * 1000), data: datos as Uint8Array<ArrayBuffer> }));
}

// ---------------------------------------------------------------- lo que sale
let manda: (b: Uint8Array<ArrayBuffer>) => void = nada;
/** Para quiénes es lo que digo (sus personajes), y si todos entienden Opus. */
let para: number[] = [];
let conOpus = false;
type Toma = { nodo: AudioWorkletNode | null; ritmo: Muestreo };
let toma: Toma | null = null;
let puerta = new Puerta(), iba = false, sobra = new Float32Array(0), antes: Float32Array[] = [];
let opus: AudioEncoder | null = null, reloj = 0;
const punto = { v: 0, i: 0 };

const sale = (datos: Uint8Array, esOpus: boolean) => void (para.length && manda(empacaTrozo({ opus: esOpus, fin: false, gente: para, datos })));
function codifica(x: Float32Array) {
  if (!conOpus || !clave) return sale(aprieta(x, punto), false);
  if (opus?.state !== "configured") {
    opus = new AudioEncoder({
      output: (c) => {
        const b = new Uint8Array(c.byteLength);
        c.copyTo(b);
        sale(b, true);
      },
      error: () => void (clave = null), // (sigue con la otra)
    });
    opus.configure(clave);
  }
  const s = new AudioData({ format: "f32-planar", sampleRate: RITMO_VOZ, numberOfFrames: x.length, numberOfChannels: 1, timestamp: (reloj += TROZO_MS * 1000), data: x as Float32Array<ArrayBuffer> });
  opus.encode(s);
  s.close();
}
function calla() {
  if (!iba) return;
  iba = false;
  const gente = para, fin = () => void (gente.length && manda(empacaTrozo({ opus: false, fin: true, gente, datos: new Uint8Array(0) })));
  if (opus?.state === "configured") void opus.flush().then(fin, fin);
  else fin();
}
function oye(x: Float32Array) {
  const suenan = [...voces.values()].some((v) => v.suena);
  if (!puerta.abre(x, suenan)) {
    calla();
    antes = [...antes.slice(-1), x];
    return;
  }
  // al abrir la puerta van también los dos trozos de antes: si no, se comería la primera letra
  if (!iba) for (const y of antes.splice(0)) codifica(y);
  iba = true;
  codifica(x);
}

export const relevo = {
  /** Lo que sabe este teléfono: 0, nada (es muy viejo); 1, llevar la voz por la página; 2, además, entender Opus. */
  sabe: () => (averiguado ??= averigua()),
  /** Por dónde sale lo que digo. */
  sale: (f: typeof manda) => void (manda = f),
  /** Prepara lo que va a sonar. Hay que hacerlo desde un toque: después, solo deja el teléfono que tiene abierto el micrófono. */
  abre: () => void (typeof AudioWorkletNode === "function" && abre()),
  cierraSalida,
  async llega(pj: number, t: TrozoVoz) {
    const s = abre();
    if (!(await s.lista) || salida !== s) return;
    const v = vozDe(pj, s);
    if (t.datos.length) {
      if (!t.opus) mete(v, suelta(t.datos), RITMO_VOZ);
      else if (typeof AudioDecoder === "function") descifra(v, t.datos);
    }
    if (!t.fin) return;
    if (v.opus?.state === "configured") await v.opus.flush().catch(nada);
    v.nodo.port.postMessage(null);
  },
  suena: (pj: number) => voces.get(pj)?.suena ?? false,
  quita,
  /** El micrófono que está abierto (nada, si se cerró). */
  micro(ctx: AudioContext | null, de: AudioNode | null) {
    calla();
    toma = null;
    if (!ctx || !de || typeof AudioWorkletNode !== "function") return;
    const t: Toma = (toma = { nodo: null, ritmo: new Muestreo(ctx.sampleRate, RITMO_VOZ) });
    puerta = new Puerta();
    sobra = new Float32Array(0);
    antes = [];
    void ctx.audioWorklet
      .addModule(pieza)
      .then(() => {
        if (toma !== t) return;
        const n = (t.nodo = new AudioWorkletNode(ctx, "voz-toma", { channelCount: 1, channelCountMode: "explicit" }));
        n.port.onmessage = (e) => {
          if (toma !== t) return;
          const x = t.ritmo.pasa(e.data as Float32Array), y = new Float32Array(sobra.length + x.length);
          y.set(sobra);
          y.set(x, sobra.length);
          let i = 0;
          for (; i + TROZO <= y.length; i += TROZO) oye(y.slice(i, i + TROZO));
          sobra = y.slice(i);
        };
        de.connect(n);
        n.connect(ctx.destination); // (no suena: así trabaja en todos los navegadores)
        n.port.postMessage(para.length > 0);
      })
      .catch(nada);
  },
  /** Con quiénes hace falta ahora. */
  para(gente: number[], todosOpus: boolean) {
    if (gente.join() === para.join() && conOpus === todosOpus) return;
    if (!gente.length) calla();
    const habia = para.length > 0;
    para = gente;
    conOpus = todosOpus;
    if (habia !== gente.length > 0) toma?.nodo?.port.postMessage(gente.length > 0);
  },
  cierra() {
    relevo.micro(null, null);
    para = [];
    if (opus && opus.state !== "closed") opus.close();
    opus = null;
    cierraSalida();
  },
};
