/**
 * La voz de la sala en este teléfono (shared/voz.ts): abre el micrófono solo si la persona lo pide, conecta con cada quien que
 * ya entró y suelta todo al salir. Con cada persona se busca el camino directo (de los dos, llama siempre el mismo: `llamaYo`);
 * mientras no esté, o si una red no lo deja, se hablan por la página (relevo.ts). Las caras, los botones y las frases, en Charla.tsx.
 */
import { useSyncExternalStore } from "react";
import { leeTrozo, llamaYo, type ModoVoz, type SenalVoz } from "@shared/voz";
import { juegosRed, vozPorLaRed } from "@/games/templo/juegos-red";
import { hablando } from "@/games/templo/mesa/mesa-sonido";
import { relevo } from "./relevo";

/** Para que dos teléfonos sepan dónde están: dos servicios públicos y gratuitos (no llevan el sonido). */
const CAMINOS: RTCConfiguration = { iceServers: [{ urls: ["stun:stun.l.google.com:19302", "stun:stun.cloudflare.com:3478"] }], bundlePolicy: "max-bundle" };
const INTENTOS = 3;
/** Lo que se espera a que aparezcan los caminos antes de mandar el recado (va todo junto, en uno solo). */
const ESPERA_CAMINOS = 2000;
/** Lo que se le da al camino directo antes de empezar por la página. */
const GRACIA = 1000;
const MICRO = "voz-micro";

export type PersonaVoz = { id: string; pj: number; nombre: string; modo: ModoVoz; estado: "uniendo" | "listo" | "sin"; habla: boolean; callado: boolean };
type Estado = {
  fase: "fuera" | "entrando" | "dentro";
  modo: ModoVoz;
  hablo: boolean;
  /** El micrófono está abierto, pero no le llega nada. */
  sordo: boolean;
  aviso: string | null;
  gente: PersonaVoz[];
  micros: { id: string; nombre: string }[];
  micro: string;
};
const NADA: Estado = { fase: "fuera", modo: "oye", hablo: false, sordo: false, aviso: null, gente: [], micros: [], micro: "" };
let estado = NADA;
const oyentes = new Set<() => void>();
function cambiar(p: Partial<Estado>) {
  estado = { ...estado, ...p };
  for (const f of oyentes) f();
}

type Enlace = {
  id: string;
  pj: number;
  nombre: string;
  modo: ModoVoz;
  n: number;
  fallos: number;
  pc: RTCPeerConnection | null;
  audio: HTMLAudioElement | null;
  /** Cómo va el camino directo. */
  directo: PersonaVoz["estado"];
  /** Lo que sabe su teléfono de la voz por la página. */
  r: 0 | 1 | 2;
  desde: number;
  hablo: number;
  /** La última vez que llegó algo por el camino directo. */
  llego: number;
  reloj?: ReturnType<typeof setTimeout>;
};
const enlaces = new Map<string, Enlace>();
/** A quiénes callé yo (por personaje: si vuelven a entrar, siguen callados). */
const callados = new Set<number>();
let yo = "";
let flujo: MediaStream | null = null;
let oidor: { ctx: AudioContext; a: AnalyserNode; d: Float32Array<ArrayBuffer> } | null = null;
let pulso: ReturnType<typeof setInterval> | undefined;
let quieta = 0;
let soltar: (() => void) | null = null;
/** Lo que sabe mi teléfono de la voz por la página, y cuándo le dije al servidor que mi voz está en esta conexión. */
let se: 0 | 1 | 2 = 0;
let aviseAt = 0, aviseEn: number | null = null;

export const sePuedeHablar = () => typeof RTCPeerConnection === "function";
/** Con esta persona se habla por la página (todavía no hay camino directo, o su red o la mía no lo dejan). */
const porPagina = (x: Enlace) => x.directo !== "listo" && x.r > 0 && se > 0 && x.pj > 0 && vozPorLaRed.abierta() && performance.now() - x.desde > GRACIA;
const pista = () => flujo?.getAudioTracks()[0] ?? null;
const guardado = () => {
  try {
    return localStorage.getItem(MICRO) ?? "";
  } catch {
    return "";
  }
};

function pinta() {
  const gente = [...enlaces.values()].map((x): PersonaVoz => {
    // (si los dos pueden por la página, «sin» no es: a lo sumo, la conexión del juego está volviendo)
    const estado = porPagina(x) ? "listo" : x.directo === "sin" && x.r && se ? "uniendo" : x.directo;
    return { id: x.id, pj: x.pj, nombre: x.nombre, modo: x.modo, estado, habla: x.modo === "habla" && estado === "listo" && performance.now() - x.hablo < 380, callado: callados.has(x.pj) };
  });
  if (JSON.stringify(gente) !== JSON.stringify(estado.gente)) cambiar({ gente });
}

// ---------------------------------------------------------------- cada enlace
function cierra(x: Enlace) {
  clearTimeout(x.reloj);
  if (x.pc) {
    x.pc.onconnectionstatechange = x.pc.ontrack = null;
    x.pc.close();
  }
  x.pc = null;
  if (x.audio) (x.audio.srcObject = null), x.audio.remove();
  x.audio = null;
}
function nuevo(x: Enlace): RTCPeerConnection {
  cierra(x);
  const pc = (x.pc = new RTCPeerConnection(CAMINOS));
  x.directo = "uniendo";
  pc.ontrack = (ev) => {
    const a = (x.audio ??= document.body.appendChild(Object.assign(new Audio(), { autoplay: true, hidden: true })));
    a.srcObject = new MediaStream([ev.track]);
    a.muted = callados.has(x.pj);
    void a.play().catch(() => addEventListener("pointerdown", () => void a.play().catch(() => null), { once: true }));
  };
  pc.onconnectionstatechange = () => {
    if (x.pc !== pc) return;
    clearTimeout(x.reloj);
    const s = pc.connectionState;
    if (s === "connected") (x.directo = "listo"), (x.fallos = 0), relevo.quita(x.pj);
    else if (s === "failed") return fallo(x);
    else if (s === "disconnected") {
      // se cortó: mientras vuelve, se siguen oyendo por la página
      x.directo = "uniendo";
      x.reloj = setTimeout(() => x.pc === pc && pc.connectionState !== "connected" && fallo(x), 5000);
    }
    pinta();
  };
  x.reloj = setTimeout(() => x.pc === pc && pc.connectionState !== "connected" && fallo(x), 14_000);
  pinta();
  return pc;
}
/** No se encontraron, o se cortó: se prueba otra vez, y a la tercera se dice. */
function fallo(x: Enlace) {
  cierra(x);
  x.fallos += 1;
  x.directo = x.fallos >= INTENTOS ? "sin" : "uniendo";
  if (x.directo === "uniendo") {
    x.reloj = setTimeout(() => void (llamaYo(yo, x.id) ? llama(x) : manda(x, { t: "otra" })), 900 * x.fallos);
  }
  pinta();
}
/** Espera a que salgan los caminos (o a que pase un momento) y los manda todos en el mismo recado. */
const conCaminos = (pc: RTCPeerConnection) =>
  new Promise<void>((ok) => {
    if (pc.iceGatheringState === "complete") return ok();
    const t = setTimeout(ok, ESPERA_CAMINOS);
    pc.addEventListener("icegatheringstatechange", () => pc.iceGatheringState === "complete" && (clearTimeout(t), ok()));
  });
async function manda(x: Enlace, s: { t: SenalVoz["t"]; sdp?: string }) {
  const de = yo, r = await juegosRed.accion("/sala/voz", { senal: { de, para: x.id, n: x.n, ...s } });
  if (!r.ok && de === yo && enlaces.get(x.id) === x && x.directo !== "listo" && r.status !== 409) fallo(x);
}
async function llama(x: Enlace) {
  if (enlaces.get(x.id) !== x) return;
  x.n += 1;
  const pc = nuevo(x);
  try {
    const t = pc.addTransceiver("audio", { direction: "sendrecv" });
    if (pista()) await t.sender.replaceTrack(pista());
    await pc.setLocalDescription(await pc.createOffer());
    await conCaminos(pc);
    if (x.pc === pc) await manda(x, { t: "oferta", sdp: pc.localDescription!.sdp });
  } catch {
    if (x.pc === pc) fallo(x);
  }
}
async function atiende(s: SenalVoz) {
  if (estado.fase === "fuera" || s.para !== yo) return;
  let x = enlaces.get(s.de);
  if (s.t === "otra") {
    if (x && llamaYo(yo, x.id) && x.directo !== "listo") await llama(x);
    return;
  }
  if (s.t === "respuesta") {
    if (!x?.pc || s.n !== x.n || x.pc.signalingState !== "have-local-offer") return;
    const pc = x.pc;
    await pc.setRemoteDescription({ type: "answer", sdp: s.sdp! }).catch(() => x!.pc === pc && fallo(x!));
    return;
  }
  if (!x) enlaces.set(s.de, (x = enlace(s.de)));
  if (s.n < x.n) return;
  x.n = s.n;
  const pc = nuevo(x);
  try {
    await pc.setRemoteDescription({ type: "offer", sdp: s.sdp! });
    const t = pc.getTransceivers()[0];
    t.direction = "sendrecv";
    if (pista()) await t.sender.replaceTrack(pista());
    await pc.setLocalDescription(await pc.createAnswer());
    await conCaminos(pc);
    if (x.pc === pc) await manda(x, { t: "respuesta", sdp: pc.localDescription!.sdp });
  } catch {
    if (x.pc === pc) fallo(x);
  }
}
const enlace = (id: string): Enlace => ({ id, pj: 0, nombre: "", modo: "oye", n: 0, fallos: 0, pc: null, audio: null, directo: "uniendo", r: 0, desde: performance.now(), hablo: -1e4, llego: -1e4 });

/** La sala cambió: se conecta con quien entró, y se suelta a quien salió. */
function mira() {
  if (estado.fase !== "dentro") return;
  const sala = juegosRed.get().sala, mio = sala?.miembros.find((m) => m.yo);
  // salí de la sala, o entré a la voz en otra pantalla
  if (!sala || mio?.voz?.id !== yo) return salir(false);
  // (por la página solo si el servidor también dice que sí: puede haberse llenado el tope del mes)
  se = mio.voz.r ?? 0;
  const estan = new Set<string>();
  for (const m of sala.miembros) {
    if (m.yo || !m.voz) continue;
    estan.add(m.voz.id);
    let x = enlaces.get(m.voz.id);
    const nueva = !x;
    if (!x) enlaces.set(m.voz.id, (x = enlace(m.voz.id)));
    Object.assign(x, { pj: m.pj, nombre: m.nombre, modo: m.voz.modo, r: m.voz.r ?? 0 });
    if (!nueva) continue;
    if (llamaYo(yo, x.id)) void llama(x);
    // le toca llamar a la otra persona: si no llega nada, se le pide
    else x.reloj = setTimeout(() => x!.pc === null && fallo(x!), 7000);
  }
  for (const [id, x] of enlaces) if (!estan.has(id)) cierra(x), relevo.quita(x.pj), enlaces.delete(id);
  pinta();
}
/** Llegó un trozo de voz por la página. */
function trozo(b: ArrayBuffer) {
  const t = estado.fase === "dentro" ? leeTrozo(new Uint8Array(b)) : null, x = t && [...enlaces.values()].find((y) => y.pj === t.gente[0]);
  // (si ya se le oye por el camino directo, no se oye dos veces)
  if (!t || !x || callados.has(x.pj) || performance.now() - x.llego < 800) return;
  void relevo.llega(x.pj, t);
}

// ---------------------------------------------------------------- mi micrófono
async function abreMicro(id: string): Promise<MediaStream> {
  const audio = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
  if (!navigator.mediaDevices?.getUserMedia) throw new DOMException("", "NotSupportedError");
  return navigator.mediaDevices.getUserMedia({ audio: id ? { ...audio, deviceId: { ideal: id } } : audio, video: false });
}
const porQueNo = (e: unknown) => {
  const n = (e as { name?: string })?.name;
  if (n === "NotAllowedError" || n === "SecurityError") return "No hay permiso para el micrófono. Puedes oír; para hablar, dale permiso en los ajustes de tu navegador.";
  if (n === "NotFoundError" || n === "OverconstrainedError") return "No encontramos un micrófono en este aparato. Puedes oír a los demás.";
  if (n === "NotReadableError") return "Otra aplicación está usando el micrófono. Ciérrala y vuelve a intentarlo.";
  return "El micrófono no se pudo abrir. Puedes oír a los demás.";
};
function escuchaMicro(f: MediaStream) {
  cierraOidor();
  const C = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!C) return;
  const ctx = new C(), a = ctx.createAnalyser(), de = ctx.createMediaStreamSource(f);
  a.fftSize = 1024;
  de.connect(a);
  void ctx.resume?.();
  relevo.micro(ctx, de);
  oidor = { ctx, a, d: new Float32Array(1024) };
  quieta = 0;
}
function cierraOidor() {
  relevo.micro(null, null);
  void oidor?.ctx.close().catch(() => null);
  oidor = null;
}
async function ponMicro(f: MediaStream | null) {
  const viejo = flujo;
  flujo = f;
  // (al abrir el micrófono, algunos teléfonos cambian cómo suena todo: lo que va a sonar se prepara otra vez)
  relevo.cierraSalida();
  if (f) {
    escuchaMicro(f);
    // si desconectan el micrófono, se sigue oyendo
    f.getAudioTracks()[0].addEventListener("ended", () => flujo === f && void vozRed.modo("oye"));
    const l = (await navigator.mediaDevices.enumerateDevices().catch(() => [])).filter((d) => d.kind === "audioinput" && d.deviceId);
    cambiar({ micros: l.map((d, i) => ({ id: d.deviceId, nombre: d.label || `Micrófono ${i + 1}` })), micro: f.getAudioTracks()[0].getSettings().deviceId ?? "" });
  } else {
    cierraOidor();
    if (se) relevo.abre(); // (todavía dentro del toque: sin micrófono, el teléfono no deja empezar a sonar después)
  }
  for (const x of enlaces.values()) await x.pc?.getSenders()[0]?.replaceTrack(pista()).catch(() => null);
  viejo?.getTracks().forEach((t) => t.stop());
  abierto();
}
/** El micrófono solo está abierto con «habla» y con la página a la vista. */
function abierto() {
  const p = pista();
  if (p) p.enabled = estado.modo === "habla" && !document.hidden;
}

/** Diez veces por segundo: quién está hablando (para el aro de su cara) y con quién hay que hablar por la página. */
function late() {
  const ya = performance.now();
  for (const x of enlaces.values()) {
    const s = x.pc?.getReceivers?.()[0]?.getSynchronizationSources?.()[0];
    // (la hora viene contada de dos maneras, según el navegador)
    if (s && Math.min(Math.abs(performance.timeOrigin + ya - s.timestamp), Math.abs(ya - s.timestamp)) < 400) {
      if (x.directo === "listo") x.llego = ya;
      if ((s.audioLevel ?? 0) > 0.015) x.hablo = ya;
    }
    if (relevo.suena(x.pj)) x.hablo = ya;
  }
  const lejos = [...enlaces.values()].filter(porPagina);
  relevo.para(estado.modo === "habla" ? lejos.map((x) => x.pj) : [], lejos.every((x) => x.r === 2));
  // el servidor me manda la voz de los demás por la conexión donde le hablé por última vez: se lo recuerdo, y enseguida si se abrió otra
  if (se && enlaces.size && (ya - aviseAt > 2000 || vozPorLaRed.desde() !== aviseEn) && vozPorLaRed.manda(new Uint8Array([0]))) (aviseAt = ya), (aviseEn = vozPorLaRed.desde());
  pinta();
  let hablo = false, sordo = estado.sordo;
  if (oidor && estado.modo === "habla" && !document.hidden) {
    oidor.a.getFloatTimeDomainData(oidor.d);
    let m = 0;
    for (const v of oidor.d) m = Math.max(m, Math.abs(v));
    hablo = m > 0.03;
    quieta = m > 0.0004 ? 0 : quieta + 1;
    sordo = quieta > 35;
  } else sordo = false;
  if (hablo !== estado.hablo || sordo !== estado.sordo) cambiar({ hablo, sordo });
}

const avisaModo = () => juegosRed.accion("/sala/voz", { id: yo, modo: estado.modo, ...(se ? { r: se } : {}) });
function salir(avisa: boolean) {
  if (estado.fase === "fuera") return;
  const aviso = estado.aviso;
  clearInterval(pulso);
  soltar?.();
  soltar = null;
  for (const x of enlaces.values()) cierra(x);
  enlaces.clear();
  flujo?.getTracks().forEach((t) => t.stop());
  flujo = null;
  cierraOidor();
  relevo.cierra();
  hablando(false);
  yo = "";
  aviseEn = null;
  cambiar({ ...NADA, aviso: avisa ? null : aviso });
  if (avisa) void juegosRed.accion("/sala/voz", {});
}

export const vozRed = {
  get: () => estado,
  subscribe: (f: () => void) => (oyentes.add(f), () => void oyentes.delete(f)),
  senal: (s: SenalVoz) => void atiende(s),
  trozo,
  /** Entrar a la voz: con el micrófono, o solo para oír. Hay que llamarla desde un toque (si no, el teléfono no deja sonar). */
  async entra(conMicro: boolean) {
    if (estado.fase !== "fuera") return;
    cambiar({ ...NADA, fase: "entrando", modo: conMicro ? "habla" : "oye" });
    relevo.abre();
    relevo.sale(vozPorLaRed.manda);
    let f: MediaStream | null = null;
    if (conMicro) {
      try {
        f = await abreMicro(guardado());
      } catch (e) {
        cambiar({ modo: "oye", aviso: porQueNo(e) });
      }
    }
    se = await relevo.sabe();
    yo = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("");
    const r = await avisaModo();
    if (!r.ok) {
      f?.getTracks().forEach((t) => t.stop());
      relevo.cierra();
      yo = "";
      return cambiar({ ...NADA, aviso: r.message });
    }
    hablando(true);
    cambiar({ fase: "dentro" });
    if (f) await ponMicro(f);
    // al cerrar la página ya no hay tiempo de esperar: el aviso sale solo
    const ve = () => (abierto(), void (oidor && oidor.ctx.state !== "running" && oidor.ctx.resume?.().catch(() => null))), va = () => (void fetch("/api/jerusalen/juegos/sala/voz", { method: "POST", keepalive: true, credentials: "include", headers: { "Content-Type": "application/json" }, body: "{}" }).catch(() => null), salir(false));
    document.addEventListener("visibilitychange", ve);
    addEventListener("pointerdown", ve); // (una llamada puede dejar parado el micrófono: vuelve con el próximo toque)
    addEventListener("pagehide", va);
    const calla = juegosRed.subscribe(mira);
    soltar = () => (document.removeEventListener("visibilitychange", ve), removeEventListener("pointerdown", ve), removeEventListener("pagehide", va), calla());
    pulso = setInterval(late, 100);
    mira();
  },
  sale: () => salir(true),
  /** Abrir o cerrar el micrófono sin salir de la voz. */
  async modo(m: ModoVoz) {
    if (estado.fase !== "dentro" || m === estado.modo) return;
    if (m === "habla" && !flujo) {
      try {
        await ponMicro(await abreMicro(guardado()));
      } catch (e) {
        return cambiar({ aviso: porQueNo(e) });
      }
    }
    if (m === "oye" && flujo) await ponMicro(null);
    cambiar({ modo: m, aviso: null, hablo: false });
    abierto();
    void avisaModo();
  },
  async micro(id: string) {
    try {
      localStorage.setItem(MICRO, id);
    } catch {
      /* sin almacenamiento */
    }
    try {
      await ponMicro(await abreMicro(id));
      cambiar({ aviso: null, sordo: false });
    } catch (e) {
      cambiar({ aviso: porQueNo(e) });
    }
  },
  /** Callar a alguien solo en mi teléfono. */
  calla(pj: number) {
    if (!callados.delete(pj)) callados.add(pj);
    for (const x of enlaces.values()) if (x.pj === pj && x.audio) x.audio.muted = callados.has(pj);
    if (callados.has(pj)) relevo.quita(pj);
    pinta();
  },
  /** Volver a probar con quien no se pudo. */
  otraVez() {
    for (const x of enlaces.values()) if (x.directo === "sin") (x.fallos = 0), fallo(x);
  },
};
export const useVoz = () => useSyncExternalStore(vozRed.subscribe, vozRed.get, vozRed.get);
