// El micrófono y la cámara del invitado, y lo que se recuerda en su aparato (su nombre y si oye con audífonos).
import type { Micro } from "./juntos";

const CLAVE = "af-invitado";
type Guardado = { nombre?: string; audifonos?: boolean; micro?: string; clave?: string };
function guardado(): Guardado {
  try {
    return (JSON.parse(localStorage.getItem(CLAVE) || "{}") as Guardado) ?? {};
  } catch {
    return {};
  }
}
export const recuerda = (x: Guardado) => {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ ...guardado(), ...x }));
  } catch {
    /* sin memoria en este navegador: vale para esta vez */
  }
};
export const loGuardado = guardado;
let deEstaVez = "";
/** Con ella, si se va la señal, vuelve a su mismo lugar. Solo la sabe este aparato. */
export function miClave(): string {
  const c = guardado().clave || deEstaVez;
  if (/^[a-z0-9]{32}$/.test(c)) return c;
  deEstaVez = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
  recuerda({ clave: deEstaVez });
  return deEstaVez;
}

/** Con audífonos no hace falta quitar el eco, y así la voz suena más natural. Por la bocina sí: si no, todos se oirían dos veces. */
export async function abreMicro({ audifonos, id }: { audifonos: boolean; id?: string }): Promise<Micro> {
  const pide = (cual: MediaTrackConstraints) => navigator.mediaDevices.getUserMedia({ audio: { ...cual, echoCancellation: !audifonos, noiseSuppression: true, autoGainControl: true, channelCount: { ideal: 1 } } });
  // (si el que eligió ya no está conectado, con el que haya)
  const flujo = await (id ? pide({ deviceId: { exact: id } }).catch((e: { name?: string }) => (e?.name === "NotAllowedError" ? Promise.reject(e) : pide({}))) : pide({}));
  const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new C({ latencyHint: "interactive" }), entrada = ctx.createGain(), mide = ctx.createAnalyser();
  mide.fftSize = 1024;
  ctx.createMediaStreamSource(flujo).connect(entrada);
  entrada.connect(mide);
  void ctx.resume().catch(() => undefined);
  return { flujo, ctx, entrada, mide };
}
/** Los micrófonos que hay, sin los repetidos que añade Windows («Predeterminado», «Comunicaciones»). */
export type UnMicro = { id: string; nombre: string; grupo: string };
export async function losMicros(): Promise<UnMicro[]> {
  const l = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "audioinput" && d.deviceId), deVerdad = l.filter((d) => !/^(default|communications)$/.test(d.deviceId));
  return (deVerdad.length ? deVerdad : l).map((d, i) => ({ id: d.deviceId, nombre: d.label.replace(/ \([0-9a-f]{4}:[0-9a-f]{4}\)$/i, "") || `#${i + 1}`, grupo: d.groupId }));
}
/** Cuál de ellos está puesto. Si nadie lo eligió, Windows solo dice «default»: se reconoce por su grupo o por su nombre. */
export function elPuesto(lista: UnMicro[], t: MediaStreamTrack | undefined): string {
  const s = t?.getSettings(), es = (si: (x: UnMicro) => boolean) => lista.find(si)?.id;
  return es((x) => x.id === s?.deviceId) ?? es((x) => !!x.grupo && x.grupo === s?.groupId) ?? es((x) => !!t?.label.includes(x.nombre)) ?? "";
}
export function cierraMicro(m: Micro | null) {
  for (const t of m?.flujo.getTracks() ?? []) t.stop();
  if (m && m.ctx.state !== "closed") void m.ctx.close().catch(() => undefined);
}
export const abreCamara = () =>
  navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24, max: 24 } } });

/** Por qué no abrió, en palabras. */
export function porQueNo(err: unknown, que: "micro" | "camara"): string {
  const n = (err as { name?: string } | null)?.name;
  if (que === "camara") {
    if (n === "NotAllowedError" || n === "SecurityError") return "No diste permiso para la cámara. Puedes seguir solo con tu voz.";
    return "La cámara no se pudo abrir. Puedes seguir solo con tu voz.";
  }
  if (n === "NotAllowedError" || n === "SecurityError") return "Falta tu permiso para usar el micrófono. Tócalo junto a la dirección de la página, arriba, permite el micrófono y vuelve a tocar «Entrar al programa».";
  if (n === "NotFoundError" || n === "OverconstrainedError") return "No encontramos un micrófono en este aparato. Conecta uno o entra desde tu teléfono.";
  if (n === "NotReadableError") return "Otra aplicación está usando el micrófono. Ciérrala y vuelve a tocar «Entrar al programa».";
  return "El micrófono no se pudo abrir. Vuelve a tocar «Entrar al programa».";
}
