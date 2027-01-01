/**
 * Hablar mientras se juega en línea (pedido de Luis, 31-dic-2026: «solo si es gratis»). La voz va directa de un teléfono a otro,
 * cifrada de punta a punta (WebRTC): no pasa por la página, nadie la graba y no cuesta nada. El servidor solo dice quién entró
 * y lleva el recado con que dos teléfonos se encuentran (server/juegos-grupo.ts, acción «voz»). Si una red no los deja
 * encontrarse, quedan las frases rápidas y las caritas.
 */
export type ModoVoz = "habla" | "mudo" | "oye";
/** `id` cambia cada vez que alguien entra a la voz: con uno nuevo, hay que volver a conectar. */
export type VozVista = { id: string; modo: ModoVoz };
/** El recado de un teléfono a otro. `n`: el número del intento (lo viejo no se atiende). */
export type SenalVoz = { de: string; para: string; n: number; t: "oferta" | "respuesta" | "otra"; sdp?: string };

/** Cada teléfono le manda su voz a todos los demás: con más de ocho ya no alcanza el internet de un teléfono. */
export const VOZ_MAX = 8;
/** Lo que pesa un recado (una oferta con sus caminos anda por los 3 KB) y cuántos manda una persona por minuto. */
export const SENAL_MAX = 12_000;
export const SENALES_POR_MINUTO = 90;

const esId = (x: unknown): x is string => typeof x === "string" && /^[a-z0-9]{8,24}$/.test(x);
const MODOS: readonly unknown[] = ["habla", "mudo", "oye"];
export function leeVoz(x: { id?: unknown; modo?: unknown }): VozVista | null {
  return esId(x.id) && MODOS.includes(x.modo) ? { id: x.id, modo: x.modo as ModoVoz } : null;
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
