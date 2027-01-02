/**
 * El programa entre varios (pedido de Luis, 1-ene-2027): quien transmite desde la Cabina le pasa un enlace a otra persona, y los dos hablan en
 * el mismo programa, cada uno desde donde esté. La voz va de un aparato al otro (WebRTC). El servidor (server/invitado.ts) solo los junta:
 * dice quién llegó, lleva los recados y, si las dos redes no se dejan hablar directo, pasa el sonido por aquí sin guardarlo.
 * La otra mitad vive en la Cabina (avivando-el-fuego-radio-theme, fuente/juntos.js): lo que cambie aquí, cambia allá.
 */
export const RUTA_JUNTOS = "/api/radio/juntos";

/** Sin las letras que se confunden (i, l, o, 0, 1): el código también se puede dictar por teléfono. */
const LETRAS = "abcdefghjkmnpqrstuvwxyz23456789";
export const LARGO_CODIGO = 10;
export const DIAS_DE_INVITACION = 7;
/** Un teléfono le manda su mezcla a cada invitado: con más de cuatro ya no alcanza su internet. */
export const DENTRO_MAX = 4;
export const ESPERAN_MAX = 6;
/** Lo más que pesa un recado: una oferta con sonido, cámara y sus caminos anda por los 8 KB. */
export const RECADO_MAX = 24_000;

export const hazCodigo = (alAzar: Uint8Array): string => Array.from(alAzar.subarray(0, LARGO_CODIGO), (b) => LETRAS[b % LETRAS.length]).join("");
/** El código tal como lo escriben: con mayúsculas, espacios o guiones. */
export function codigoDe(x: unknown): string | null {
  const c = typeof x === "string" ? x.toLowerCase().replace(/[\s-]/g, "") : "";
  return c.length === LARGO_CODIGO && [...c].every((l) => LETRAS.includes(l)) ? c : null;
}
export function nombreDe(x: unknown): string | null {
  const n = typeof x === "string" ? x.replace(/[\p{Cc}\p{Cf}<>]/gu, " ").replace(/\s+/g, " ").trim() : "";
  return n ? Array.from(n).slice(0, 40).join("").trim() : null;
}

/** Cómo lleva el sonido por la página: 0, no sabe; 1, con la compresión propia; 2, además con Opus. */
export type Relevo = 0 | 1 | 2;
export type Aparato = "telefono" | "computadora";
/** Quien llegó con el enlace. `n`: su número mientras dure (1 a 10), para el sonido que pasa por la página. */
export type Llegado = { id: string; n: number; nombre: string; aparato: Aparato; r: Relevo; dentro: boolean; desde: number };

export type DelInvitado =
  | { t: "hola"; soy: "invitado"; codigo: string; clave: string; nombre: string; aparato: Aparato; r: Relevo }
  | { t: "r"; r: object }
  | { t: "adios" };
export type DeLaCabina =
  | { t: "hola"; soy: "cabina"; codigo: string; llave: string; equipo: string; toma: boolean; dentro: string[] }
  | { t: "r"; a: string; r: object }
  | { t: "deja" | "saca"; id: string }
  | { t: "ocupada"; si: boolean };
export type PorQueNo = "no-existe" | "llena" | "fuera" | "otra";
export type AlInvitado =
  | { t: "hola"; id: string; cabina: boolean; dentro: boolean; pagina: boolean; quien: string }
  | { t: "cabina"; si: boolean }
  | { t: "dentro"; si: boolean }
  | { t: "pagina"; si: boolean }
  | { t: "r"; r: object }
  | { t: "no"; porque: PorQueNo };
export type ALaCabina =
  | { t: "hola"; pagina: boolean }
  | { t: "gente"; gente: Llegado[] }
  | { t: "salio"; id: string }
  | { t: "pagina"; si: boolean }
  | { t: "r"; de: string; r: object }
  | { t: "no"; porque: PorQueNo | "llave" | "hay-otra" };

const objeto = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const texto = (x: unknown, patron: RegExp): x is string => typeof x === "string" && patron.test(x);
export const esId = (x: unknown): x is string => texto(x, /^[a-f0-9]{16}$/);

/** Un mensaje recién llegado, limpio; `null` si no es de los que se conocen. */
export function leeRecado(crudo: string): DelInvitado | DeLaCabina | null {
  let m: unknown;
  try {
    m = JSON.parse(crudo);
  } catch {
    return null;
  }
  if (!objeto(m)) return null;
  if (m.t === "hola") {
    const codigo = codigoDe(m.codigo);
    if (!codigo) return null;
    if (m.soy === "cabina") {
      if (!texto(m.llave, /^[\w-]{20,80}$/) || !texto(m.equipo, /^[a-z0-9]{8,24}$/)) return null;
      return { t: "hola", soy: "cabina", codigo, llave: m.llave, equipo: m.equipo, toma: m.toma === true, dentro: Array.isArray(m.dentro) ? m.dentro.filter(esId).slice(0, DENTRO_MAX) : [] };
    }
    const nombre = nombreDe(m.nombre);
    if (m.soy !== "invitado" || !nombre || !texto(m.clave, /^[a-z0-9]{24,64}$/)) return null;
    return { t: "hola", soy: "invitado", codigo, clave: m.clave, nombre, aparato: m.aparato === "computadora" ? "computadora" : "telefono", r: m.r === 1 || m.r === 2 ? m.r : 0 };
  }
  if (m.t === "r") return objeto(m.r) ? (m.a === undefined ? { t: "r", r: m.r } : esId(m.a) ? { t: "r", a: m.a, r: m.r } : null) : null;
  if (m.t === "deja" || m.t === "saca") return esId(m.id) ? { t: m.t, id: m.id } : null;
  if (m.t === "ocupada") return { t: "ocupada", si: m.si === true };
  return m.t === "adios" ? { t: "adios" } : null;
}

// ---------------------------------------------------------------- el sonido por la página
/** En trozos de 40 milésimas: Opus a 48 000 muestras por segundo o, para quien no lo entiende, la compresión propia a 24 000. */
export const TROZO_MS = 40;
export const RITMO_OPUS = 48_000;
export const RITMO_PROPIO = 24_000;
const TROZO_MAX = 1200;
/** Por la red: [1, señas (1: Opus), de quién o para quién (su número), la cuenta, el sonido…]. */
export type Trozo = { opus: boolean; n: number; cuenta: number; datos: Uint8Array };
export function empacaTrozo(t: Trozo): Uint8Array<ArrayBuffer> {
  const b = new Uint8Array(4 + t.datos.length);
  b.set([1, t.opus ? 1 : 0, t.n, t.cuenta & 255]);
  b.set(t.datos, 4);
  return b;
}
export function leeTrozo(b: Uint8Array): Trozo | null {
  if (b.length < 5 || b.length > 4 + TROZO_MAX || b[0] !== 1 || b[1] > 1 || b[2] > 99) return null;
  return { opus: b[1] === 1, n: b[2], cuenta: b[3], datos: b.subarray(4) };
}
