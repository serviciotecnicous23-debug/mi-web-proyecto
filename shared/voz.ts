/**
 * Hablar mientras se juega en línea (pedido de Luis, 31-dic-2026: «solo si es gratis»). Nadie graba la voz. Va por uno de dos caminos:
 * - **El directo**, de un teléfono a otro y cifrado de punta a punta (WebRTC): no gasta nada. El servidor solo dice quién entró y
 *   lleva el recado con que dos teléfonos se encuentran (server/juegos-grupo.ts, acción «voz»).
 * - **Por la página**, cuando una de las dos redes no deja el directo (pasa con muchos datos del teléfono, y se quedaba en
 *   «Conectando…»): va en trozos por la misma conexión del juego, y el servidor los reparte sin guardarlos.
 */
export type ModoVoz = "habla" | "mudo" | "oye";
/**
 * `id` cambia cada vez que alguien entra a la voz: con uno nuevo, hay que volver a conectar. `r`: su teléfono sabe llevar la voz por
 * la página (1) y además entiende la comprimida con Opus (2). Sin `r`, solo el camino directo.
 */
export type VozVista = { id: string; modo: ModoVoz; r?: 1 | 2 };
/** El recado de un teléfono a otro. `n`: el número del intento (lo viejo no se atiende). */
export type SenalVoz = { de: string; para: string; n: number; t: "oferta" | "respuesta" | "otra"; sdp?: string };

/** Cada teléfono le manda su voz a todos los demás: con más de ocho ya no alcanza el internet de un teléfono. */
export const VOZ_MAX = 8;
/** Lo que pesa un recado (una oferta con sus caminos anda por los 3 KB) y cuántos manda una persona por minuto. */
export const SENAL_MAX = 12_000;
export const SENALES_POR_MINUTO = 90;

const esId = (x: unknown): x is string => typeof x === "string" && /^[a-z0-9]{8,24}$/.test(x);
const MODOS: readonly unknown[] = ["habla", "mudo", "oye"];
export function leeVoz(x: { id?: unknown; modo?: unknown; r?: unknown }): VozVista | null {
  return esId(x.id) && MODOS.includes(x.modo) ? { id: x.id, modo: x.modo as ModoVoz, ...(x.r === 1 || x.r === 2 ? { r: x.r } : {}) } : null;
}
export function leeSenal(x: unknown): SenalVoz | null {
  const s = x as Partial<SenalVoz> | null;
  if (!s || typeof s !== "object" || !esId(s.de) || !esId(s.para) || s.de === s.para) return null;
  if (!Number.isInteger(s.n) || s.n! < 0 || s.n! > 99) return null;
  if (s.t === "otra") return { de: s.de, para: s.para, n: s.n!, t: "otra" };
  if ((s.t !== "oferta" && s.t !== "respuesta") || typeof s.sdp !== "string" || !s.sdp.startsWith("v=0") || s.sdp.length > SENAL_MAX) return null;
  return { de: s.de, para: s.para, n: s.n!, t: s.t, sdp: s.sdp };
}
/** De cada dos, llama siempre el mismo (los dos lo saben sin preguntarse). */
export const llamaYo = (yo: string, otro: string) => yo < otro;

// ---------------------------------------------------------------- por la página
/** La voz por la página va a 16 000 muestras por segundo, en trozos de 40 milésimas. */
export const RITMO_VOZ = 16_000;
export const TROZO_MS = 40;
/** Lo más que pesa el sonido de un trozo (sin Opus son 323 bytes). */
export const TROZO_MAX = 700;
/**
 * Un trozo de voz. `gente`: al salir del teléfono, los personajes para los que es; al llegar, el de quien habla. `fin`: con éste
 * se calla un momento (así quien oye sabe que no falta nada). Por la red: [1, señas, cuántos son, cada uno en 4 bytes…, el sonido].
 */
export type TrozoVoz = { opus: boolean; fin: boolean; gente: number[]; datos: Uint8Array };
export function empacaTrozo(t: TrozoVoz): Uint8Array<ArrayBuffer> {
  const b = new Uint8Array(3 + t.gente.length * 4 + t.datos.length), v = new DataView(b.buffer);
  b[0] = 1;
  b[1] = (t.opus ? 1 : 0) | (t.fin ? 2 : 0);
  b[2] = t.gente.length;
  t.gente.forEach((pj, i) => v.setUint32(3 + i * 4, pj, true));
  b.set(t.datos, 3 + t.gente.length * 4);
  return b;
}
export function leeTrozo(b: Uint8Array): TrozoVoz | null {
  const n = b[2], desde = 3 + n * 4, pesa = b.length - desde, fin = !!(b[1] & 2);
  if (b[0] !== 1 || b[1] > 3 || !(n >= 1 && n < VOZ_MAX) || pesa > TROZO_MAX || pesa < (fin ? 0 : 1)) return null;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  return { opus: !!(b[1] & 1), fin, gente: Array.from({ length: n }, (_, i) => v.getUint32(3 + i * 4, true)), datos: b.subarray(desde) };
}
